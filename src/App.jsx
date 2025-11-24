import { useState, useEffect } from "react";
import Scanner from "./components/Scanner";
import SavedParcels from "./components/SavedParcels";
import { addParcel, getAllParcels, delParcel } from "./db";

function App() {
  const [screen, setScreen] = useState("menu");
  const [oid, setOid] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [showParcelForm, setShowParcelForm] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [parcels, setParcels] = useState([]);

  useEffect(() => {
    if (screen === "view") fetchParcels();
  }, [screen]);

  const fetchParcels = async () => {
    const storedParcels = await getAllParcels();
    setParcels(storedParcels);
  };

  const saveParcel = async () => {
    const newParcel = { 
      oid, 
      name, 
      price, 
      date: new Date().toISOString().split('T')[0] // YYYY-MM-DD
    };
    await addParcel(newParcel);
    setParcels(prev => [...prev, newParcel]);

    setOid("");
    setName("");
    setPrice("");
    setShowParcelForm(false);
    setShowManualInput(false);
  };

  const deleteParcel = async (idToDelete) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this parcel?");
    if (!confirmDelete) return;

    await delParcel(idToDelete);
    setParcels(prev => prev.filter(p => p.id !== idToDelete));
  };

  return (
    <div
      className="container is-flex is-flex-direction-column is-justify-content-center is-align-items-center"
      style={{ minHeight: "100vh", width: "100%", padding: "20px" }}
    >
      {screen === "menu" && (
        <div className="box" style={{ maxWidth: "480px", width: "100%", textAlign: "center" }}>
          <h1 className="title">SPX Parcel App</h1>
          <div
            className="buttons is-flex is-flex-direction-column is-align-items-center"
            style={{ gap: "15px", marginTop: "20px" }}
          >
            <button
              className="button is-warning is-large"
              onClick={() => setScreen("scan")}
            >
              Scan / Enter OID
            </button>
            <button
              className="button is-link is-large"
              onClick={() => setScreen("view")}
            >
              View Saved Parcels
            </button>
          </div>
        </div>
      )}

      {screen === "scan" && (
        <div
          className="box"
          style={{
            maxWidth: "480px",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <h2 className="title is-4" style={{ textAlign: "center" }}>
            Scan Barcode / Enter OID
          </h2>

          <div style={{ width: "100%", display: "flex", justifyContent: "flex-end" }}>
            <button
              className="button is-success is-small"
              onClick={() => setShowManualInput(!showManualInput)}
            >
              Enter Manually
            </button>
          </div>

          {showManualInput && (
            <div className="field mt-3" style={{ width: "100%" }}>
              <div className="control">
                <input
                  className="input"
                  type="text"
                  placeholder="Type OID"
                  value={oid}
                  onChange={(e) => setOid(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setShowParcelForm(true);
                  }}
                />
              </div>
            </div>
          )}

          <div style={{ width: "100%", marginTop: "15px" }}>
          <Scanner
            onDetected={(codeLast4) => {
              setOid(codeLast4); // now we store only last 4 characters
              setShowParcelForm(true);
            }}
          />
          </div>

          <p className="mt-3">
            <strong>Detected OID:</strong> {oid || "Waiting..."}
          </p>

          {oid && !showParcelForm && (
            <button
              className="button is-primary mt-2"
              onClick={() => setShowParcelForm(true)}
            >
              Continue
            </button>
          )}

          {showParcelForm && (
            <div className="box mt-4" style={{ width: "100%" }}>
              <h3 className="title is-5" style={{ textAlign: "center" }}>Enter Parcel Info</h3>
              <div className="field">
                <label className="label">Name</label>
                <div className="control">
                  <input
                    className="input"
                    type="text"
                    placeholder="Parcel Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label className="label">Price</label>
                <div className="control">
                  <input
                    className="input"
                    type="number"
                    placeholder="Parcel Price"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="buttons is-flex is-justify-content-center mt-3" style={{ gap: "10px" }}>
                <button className="button is-success" onClick={saveParcel}>
                  Save Parcel
                </button>
                <button
                  className="button is-light"
                  onClick={() => {
                    setShowParcelForm(false);
                    setShowManualInput(false);
                    setOid("");
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <button
            className="button is-light mt-3"
            onClick={() => {
              setScreen("menu");
              setShowParcelForm(false);
              setShowManualInput(false);
              setOid("");
            }}
          >
            Back
          </button>
        </div>
      )}

      {screen === "view" && (
        <SavedParcels
          parcels={parcels}
          deleteParcel={deleteParcel}
          goBack={() => setScreen("menu")}
        />
      )}
    </div>
  );
}

export default App;
