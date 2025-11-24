import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

export default function Scanner({ onDetected }) {
  const videoRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (!isMobile) {
      setError("Camera scanning works only on mobile devices.");
      return;
    }

    const codeReader = new BrowserMultiFormatReader();
    let selectedDeviceId;

    BrowserMultiFormatReader.listVideoInputDevices()
      .then((videoInputDevices) => {
        if (!videoInputDevices || videoInputDevices.length === 0) {
          setError("No camera found on this device.");
          return;
        }

        selectedDeviceId = videoInputDevices[0].deviceId;

        codeReader.decodeFromVideoDevice(
          selectedDeviceId,
          videoRef.current,
          (result, err) => {
            if (result) {
              // Only return the last 4 characters
              const last4 = result.text.slice(-4);
              onDetected(last4);
            }
            if (err && !(err.name === "NotFoundException")) {
              console.error(err);
            }
          }
        );
      })
      .catch((err) => {
        console.error("Camera error:", err);
        setError("Unable to access camera.");
      });

    return () => {
      codeReader.reset();
    };
  }, [onDetected]);

  if (error)
    return (
      <div
        style={{
          width: "100%",
          height: "300px",
          border: "1px solid #555",
          borderRadius: 10,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          padding: "10px",
        }}
      >
        {error}
      </div>
    );

  return (
    <video
      ref={videoRef}
      style={{
        width: "100%",
        height: "300px",
        border: "1px solid #555",
        borderRadius: 10,
      }}
      muted
      autoPlay
    />
  );
}
