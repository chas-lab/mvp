import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default Leaflet icon paths
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9/dist/images/marker-shadow.png",
});

// Veterinarias de CABA
const vets = [
  {
    name: "Clínica Veterinaria Pet Care",
    position: [-34.5881, -58.4307],
  },
  {
    name: "Hospital Veterinario Central",
    position: [-34.5945, -58.3925],
  },
  {
    name: "Veterinaria San Telmo",
    position: [-34.6203, -58.3735],
  },
];

const CabaVetsMap = () => {
  return (
    <div className="w-full h-64 rounded-2xl overflow-hidden shadow-md mb-6">
      <MapContainer
        center={[-34.6037, -58.3816]} // Centro de CABA
        zoom={12}
        scrollWheelZoom={false}
        className="w-full h-full z-[10]"
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {vets.map((vet, i) => (
          <Marker key={i} position={vet.position}>
            <Popup>{vet.name}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default CabaVetsMap;
