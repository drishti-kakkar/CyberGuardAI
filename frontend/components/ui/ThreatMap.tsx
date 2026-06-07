"use client";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const THREAT_POINTS = [
  { lat: 19.076, lng: 72.877,  city: "Mumbai",      type: "Job Scam",         count: 847, risk: "CRITICAL" },
  { lat: 28.613, lng: 77.209,  city: "Delhi",        type: "Phishing",         count: 623, risk: "HIGH"     },
  { lat: 6.524,  lng: 3.379,   city: "Lagos",        type: "Investment Fraud", count: 512, risk: "CRITICAL" },
  { lat: 23.810, lng: 90.412,  city: "Dhaka",        type: "Lottery Scam",     count: 398, risk: "HIGH"     },
  { lat: 14.599, lng: 120.984, city: "Manila",       type: "Romance Scam",     count: 334, risk: "HIGH"     },
  { lat: 22.572, lng: 88.363,  city: "Kolkata",      type: "Job Scam",         count: 289, risk: "CRITICAL" },
  { lat: 24.860, lng: 67.010,  city: "Karachi",      type: "Phishing",         count: 201, risk: "HIGH"     },
  { lat: 40.712, lng: -74.006, city: "New York",     type: "Tech Support",     count: 156, risk: "HIGH"     },
  { lat: 51.507, lng: -0.127,  city: "London",       type: "Phishing",         count: 143, risk: "HIGH"     },
  { lat: -23.55, lng: -46.633, city: "São Paulo",    type: "Investment Fraud", count: 98,  risk: "HIGH"     },
  { lat: 13.082, lng: 80.270,  city: "Chennai",      type: "Job Scam",         count: 87,  risk: "HIGH"     },
  { lat: 12.971, lng: 77.594,  city: "Bangalore",    type: "Phishing",         count: 76,  risk: "HIGH"     },
  { lat: 37.774, lng: -122.41, city: "San Francisco",type: "Crypto Scam",      count: 54,  risk: "HIGH"     },
];

const RISK_COLOR: Record<string, string> = {
  CRITICAL: "#e5203a",
  HIGH:     "#f59e0b",
  LOW:      "#22c55e",
};

function getRadius(count: number): number {
  if (count > 500) return 22;
  if (count > 200) return 16;
  if (count > 100) return 12;
  return 8;
}

export default function ThreatMap() {
  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      style={{ height: "500px", width: "100%", background: "#09090b" }}
      zoomControl={true}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
      />
      {THREAT_POINTS.map((point, i) => (
        <CircleMarker
          key={i}
          center={[point.lat, point.lng]}
          radius={getRadius(point.count)}
          fillColor={RISK_COLOR[point.risk]}
          color={RISK_COLOR[point.risk]}
          weight={1}
          opacity={0.8}
          fillOpacity={0.5}
        >
          <Popup>
            <div style={{fontFamily:"IBM Plex Mono,monospace",fontSize:"12px",minWidth:"160px"}}>
              <div style={{fontWeight:700,fontSize:"13px",marginBottom:"4px"}}>{point.city}</div>
              <div style={{color:"#666",marginBottom:"2px"}}>Type: {point.type}</div>
              <div style={{color:"#666",marginBottom:"2px"}}>Reports: {point.count}</div>
              <div style={{color:RISK_COLOR[point.risk],fontWeight:700}}>{point.risk}</div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}