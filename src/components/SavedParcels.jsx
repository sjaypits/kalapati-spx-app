import { useState, useEffect } from "react";
import { getAllParcels, delParcel } from "../db";

export default function SavedParcels({ goBack }) {
  const [parcels, setParcels] = useState([]);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split("T")[0]);
  const [searchText, setSearchText] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [selectAll, setSelectAll] = useState(false);

  // Fetch parcels on mount
  useEffect(() => {
    fetchParcels();
  }, []);

  const fetchParcels = async () => {
    const data = await getAllParcels();
    setParcels(data.map((p) => ({ ...p, selected: false })));
  };

  // Toggle selection
  const toggleSelect = (id) => {
    setParcels((prev) =>
      prev.map((p) => (p.id === id ? { ...p, selected: !p.selected } : p))
    );
  };

  // Delete a single parcel
  const deleteParcel = async (id) => {
    if (!window.confirm("Are you sure you want to delete this parcel?")) return;
    await delParcel(id);
    setParcels((prev) => prev.filter((p) => p.id !== id));
  };

  // Delete selected parcels
  const deleteSelected = async () => {
    if (!window.confirm("Delete all selected parcels?")) return;
    const selectedIds = parcels.filter((p) => p.selected).map((p) => p.id);
    for (const id of selectedIds) {
      await delParcel(id);
    }
    setParcels((prev) => prev.filter((p) => !p.selected));
    setSelectAll(false);
  };

  // Select / Deselect all
  const toggleSelectAll = () => {
    const newValue = !selectAll;
    setSelectAll(newValue);
    setParcels((prev) => prev.map((p) => ({ ...p, selected: newValue })));
  };

  // Sort columns
  const sortBy = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") direction = "desc";
    setSortConfig({ key, direction });
  };

  const sortedParcels = [...parcels]
    .filter((p) => p.date === filterDate)
    .filter((p) =>
      p.name.toLowerCase().includes(searchText.toLowerCase()) ||
      p.oid.toLowerCase().includes(searchText.toLowerCase())
    )
    .sort((a, b) => {
      if (!sortConfig.key) return 0;
      const valA = a[sortConfig.key];
      const valB = b[sortConfig.key];
      if (sortConfig.key === "price") {
        return sortConfig.direction === "asc"
          ? parseFloat(valA) - parseFloat(valB)
          : parseFloat(valB) - parseFloat(valA);
      } else {
        return sortConfig.direction === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }
    });

  // Totals
  const selectedParcels = sortedParcels.filter((p) => p.selected);
  const totalAmount = selectedParcels.reduce((sum, p) => sum + parseFloat(p.price || 0), 0);
  const totalCount = selectedParcels.length;

  // Unselected parcels totals
  const unselectedParcels = sortedParcels.filter((p) => !p.selected);
  const totalAmountUnselected = unselectedParcels.reduce((sum, p) => sum + parseFloat(p.price || 0), 0);
  const totalCountUnselected = unselectedParcels.length;

  // Export CSV
  const exportCSV = (data) => {
    if (!data || data.length === 0) {
      alert("No parcels to export.");
      return;
    }

    const header = ["OID", "Name", "Price", "Date"];
    const rows = data.map((p) => [p.oid, p.name, p.price, p.date || ""]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [header.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "parcels.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const PASSWORD = "1234"; // change to your desired password

  const exportWithPassword = (data) => {
    if (!data || data.length === 0) {
      alert("No parcels to export.");
      return;
    }

    const entered = prompt("Enter password to export:");
    if (entered !== PASSWORD) {
      alert("Incorrect password! Export cancelled.");
      return;
    }

    exportCSV(data);
  };

  return (
    <div
      className="box"
      style={{
        width: "100%",
        maxWidth: "480px",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        padding: "10px",
      }}
    >
      <h2
        className="title is-4"
        style={{ textAlign: "center", marginBottom: "10px", color: "#000" }}
      >
        Saved Parcels
      </h2>

      {/* Date Filter */}
      <div style={{ marginBottom: "10px", textAlign: "center" }}>
        <label style={{ marginRight: "10px" }}>Select Date:</label>
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
        />
      </div>

      {/* Quick Search */}
      <div style={{ marginBottom: "10px", textAlign: "center" }}>
        <input
          type="text"
          placeholder="Quick Search by OID or Name"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ width: "80%", padding: "5px" }}
        />
      </div>

      {sortedParcels.length === 0 ? (
        <p>No parcels found.</p>
      ) : (
        <>
          {/* Table */}
          <div
            style={{
              flex: 1,
              width: "100%",
              overflowY: "auto",
              border: "1px solid #ddd",
              borderRadius: "5px",
            }}
          >
            <table
              className="table is-fullwidth is-striped"
              style={{ tableLayout: "fixed" }}
            >
              <colgroup>
                <col style={{ width: "10%" }} />
                <col style={{ width: "22%" }} />
                <col style={{ width: "18%" }} />
                <col style={{ width: "18%" }} />
                <col style={{ width: "10%" }} />
              </colgroup>
              <thead
                style={{
                  position: "sticky",
                  top: 0,
                  background: "#222",
                  color: "#FFF",
                }}
              >
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th style={{ cursor: "pointer" }} onClick={() => sortBy("oid")}>
                    OID{" "}
                    {sortConfig.key === "oid"
                      ? sortConfig.direction === "asc"
                        ? "▲"
                        : "▼"
                      : ""}
                  </th>
                  <th style={{ cursor: "pointer" }} onClick={() => sortBy("name")}>
                    Name{" "}
                    {sortConfig.key === "name"
                      ? sortConfig.direction === "asc"
                        ? "▲"
                        : "▼"
                      : ""}
                  </th>
                  <th style={{ cursor: "pointer" }} onClick={() => sortBy("price")}>
                    Price{" "}
                    {sortConfig.key === "price"
                      ? sortConfig.direction === "asc"
                        ? "▲"
                        : "▼"
                      : ""}
                  </th>
                  <th>Del</th>
                </tr>
              </thead>
              <tbody>
                {sortedParcels.map((p) => (
                  <tr key={p.id}>
                    <td
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={p.selected}
                        onChange={() => toggleSelect(p.id)}
                        style={{ width: "20px", height: "20px", cursor: "pointer" }}
                      />
                    </td>
                    <td
                      style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {p.oid}
                    </td>
                    <td
                      style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {p.name}
                    </td>
                    <td
                      style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      ₱{p.price}
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <button
                        className="button is-danger is-small"
                        onClick={() => deleteParcel(p.id)}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div
            style={{
              marginTop: "10px",
              display: "flex",
              justifyContent: "space-between",
              width: "100%",
              padding: "0 10px",
              fontWeight: "bold",
            }}
          >
            <span>Total Selected Parcels: {totalCount}</span>
            <span>Total Amount (Selected): ₱{totalAmount.toFixed(2)}</span>
          </div>

          <div
            style={{
              marginTop: "10px",
              display: "flex",
              justifyContent: "space-between",
              width: "100%",
              padding: "0 10px",
              fontWeight: "bold",
            }}
          >
            <span>Total Unselected Parcels: {totalCountUnselected}</span>
            <span>Total Amount (Unselected): ₱{totalAmountUnselected.toFixed(2)}</span>
          </div>

          {/* Batch Actions */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "10px",
              marginTop: "10px",
            }}
          >
            <button className="button is-danger" onClick={deleteSelected}>
              Delete Selected
            </button>
            <button
              className="button is-link"
              onClick={() => exportWithPassword(selectedParcels)}
            >
              Export Selected
            </button>
            <button
              className="button is-primary"
              onClick={() => exportWithPassword(sortedParcels)}
            >
              Export All
            </button>
          </div>
        </>
      )}

      {/* Bottom Buttons */}
      <div
        className="buttons mt-3"
        style={{ display: "flex", gap: "10px", justifyContent: "center" }}
      >
        <button className="button is-light" onClick={goBack}>
          Back
        </button>
      </div>
    </div>
  );
}
