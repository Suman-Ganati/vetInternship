// src/components/MapPicker.jsx
import { useEffect, useRef } from "react";

export default function MapPicker({ onLocationSelect }) {
  const mapRef = useRef(null);

  useEffect(() => {
    // Wait until the Maps JS API is ready
    if (!window.google || !window.google.maps) {
      console.error("Google Maps not loaded yet");
      return;
    }

    const map = new google.maps.Map(mapRef.current, {
      center: { lat: 12.9716, lng: 77.5946 }, // default (Bangalore)
      zoom: 13,
      mapId: "DEMO_MAP_ID", // optional
    });

    let marker;

    map.addListener("click", (e) => {
      const position = e.latLng;

      // Create or move the marker
      if (!marker) {
        // ✅ Use AdvancedMarkerElement safely
        marker = new google.maps.marker.AdvancedMarkerElement({
          map,
          position,
          title: "Selected Location",
        });
      } else {
        marker.position = position;
      }

      // Pass coordinates to parent as [lng, lat] for GeoJSON
      if (onLocationSelect) {
        onLocationSelect([position.lng(), position.lat()]);
      }
    });
  }, [onLocationSelect]);

  return (
    <div
      ref={mapRef}
      style={{
        width: "100%",
        height: "400px",
        borderRadius: "10px",
        overflow: "hidden",
      }}
    />
  );
}
