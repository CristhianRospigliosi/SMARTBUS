import {
    MapContainer,
    TileLayer,
    Marker,
    Polyline,
    Popup,
    useMap,
    CircleMarker
} from "react-leaflet";
import { useEffect, useState } from "react";
import axios from "axios";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./RutaMapa.css";

// Corrige íconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const API_URL =
    process.env.NODE_ENV === "production"
        ? "/api_2"
        : "http://localhost:80/api_2";

const tiposIncidencia = {
    choque: {
        icono: "💥",
        texto: "Choque"
    },
    calle_cerrada: {
        icono: "⛔",
        texto: "Calle cerrada"
    },
    obras: {
        icono: "🚧",
        texto: "Obras en la vía"
    },
    trafico: {
        icono: "🚦",
        texto: "Tráfico intenso"
    },
    desvio: {
        icono: "↪️",
        texto: "Desvío"
    }
};

const RADIO_INCIDENTE_KM = 0.03; 
// 0.03 km = 30 metros
// Si quieres más tolerancia usa 0.05 = 50 metros

function distanciaKm(lat1, lng1, lat2, lng2) {
    const R = 6371;

    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
}

function distanciaMinimaIncidenteARuta(incidencia, coordenadas) {
    const latInc = parseFloat(incidencia.latitud);
    const lngInc = parseFloat(incidencia.longitud);

    let menorDistancia = Infinity;

    coordenadas.forEach((coord) => {
        const latCoord = parseFloat(coord.latitud);
        const lngCoord = parseFloat(coord.longitud);

        const distancia = distanciaKm(
            latInc,
            lngInc,
            latCoord,
            lngCoord
        );

        if (distancia < menorDistancia) {
            menorDistancia = distancia;
        }
    });

    return menorDistancia;
}

function crearIconoIncidencia(tipo) {
    const info = tiposIncidencia[tipo] || {
        icono: "⚠️",
        texto: "Incidente"
    };

    return L.divIcon({
        className: "incidencia-icon",
        html: `<div class="incidencia-icon-inner">${info.icono}</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -12]
    });
}

function AjustarVista({ posiciones }) {
    const map = useMap();

    useEffect(() => {
        if (posiciones.length > 0) {
            map.fitBounds(posiciones, {
                padding: [40, 40],
                maxZoom: 15
            });
        }
    }, [posiciones, map]);

    return null;
}

export default function RutaMapa({ ruta, user = null }) {
    const [incidencias, setIncidencias] = useState([]);
    const [posicionUsuario, setPosicionUsuario] = useState(null);

    const coordenadas = ruta?.coordenadas || [];
    const rutaId = ruta?.id_ruta || null;

    const emailUser = user?.email?.toLowerCase().trim() || "";

    const esAdminIncidencias = /@[^@\s]*smartbus[^@\s]*\.pe$/.test(emailUser);

    const posiciones = coordenadas.map((p) => [
        parseFloat(p.latitud),
        parseFloat(p.longitud)
    ]);

    const limitesArequipa = [
        [-16.55, -71.70],
        [-16.25, -71.35]
    ];

    const cargarIncidencias = async () => {
        if (!rutaId) {
            setIncidencias([]);
            return;
        }

        try {
            const res = await axios.get(
                `${API_URL}/incidencias-ruta?id_ruta=${rutaId}`
            );

            if (res.data.status === 1) {
            const incidenciasServidor = res.data.incidencias || [];

            const incidenciasCercanas = incidenciasServidor
                .map((incidencia) => {
                    const distancia = distanciaMinimaIncidenteARuta(
                        incidencia,
                        coordenadas
                    );

                    return {
                        ...incidencia,
                        distancia_a_tramo_km: distancia
                    };
                })
                .filter((incidencia) => {
                    return incidencia.distancia_a_tramo_km <= RADIO_INCIDENTE_KM;
                });

            setIncidencias(incidenciasCercanas);
        } else {
            setIncidencias([]);
        }
        } catch (error) {
            console.error("Error cargando incidencias:", error);
            setIncidencias([]);
        }
    };

    useEffect(() => {
        cargarIncidencias();
    }, [rutaId, coordenadas.length]);

    const crearIncidencia = async (tipo, coordenada) => {
        if (!coordenada) return;

        try {
            const res = await axios.post(`${API_URL}/admin-crear-incidencia`, {
                email_admin: user.email,
                id_ruta: ruta.id_ruta,
                id_coordenada: coordenada.id_coordenada,
                tipo,
                descripcion: tiposIncidencia[tipo]?.texto || "Incidente"
            });

            alert(res.data.message);

            if (res.data.status === 1) {
                cargarIncidencias();
            }
        } catch (error) {
            console.error("Error creando incidencia:", error);
            alert("Error al registrar la incidencia.");
        }
    };

    const quitarIncidencia = async (idIncidencia) => {
        const confirmar = window.confirm("¿Quieres retirar esta incidencia?");

        if (!confirmar) return;

        try {
            const res = await axios.post(`${API_URL}/admin-quitar-incidencia`, {
                email_admin: user.email,
                id_incidencia: idIncidencia
            });

            alert(res.data.message);

            if (res.data.status === 1) {
                cargarIncidencias();
            }
        } catch (error) {
            console.error("Error quitando incidencia:", error);
            alert("Error al retirar la incidencia.");
        }
    };
    useEffect(() => {
    if (!navigator.geolocation) {
        console.log("El navegador no soporta geolocalización.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            setPosicionUsuario([lat, lng]);
        },
        (error) => {
            console.log("No se pudo obtener la ubicación:", error);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 30000
        }
    );
}, []);
    // Este return ahora va DESPUÉS de los hooks
    if (!ruta || coordenadas.length === 0) {
        return null;
    }

    return (
        <div className="ruta-mapa-card">
            <div className="ruta-mapa-info">
                <h3>{ruta.nombre_ruta}</h3>

                {ruta.empresa && (
                    <p>
                        Empresa: <strong>{ruta.empresa}</strong>
                    </p>
                )}

                <p>
                    Duración estimada: <strong>{ruta.drcion_estmda}</strong>
                </p>

                <p>
                    Distancia: <strong>{ruta.dstncia_km} km</strong>
                </p>

                {incidencias.length > 0 && (
                    <p className="incidencias-alerta">
                        ⚠️ Esta ruta tiene {incidencias.length} incidencia
                        {incidencias.length > 1 ? "s" : ""} activa
                        {incidencias.length > 1 ? "s" : ""}.
                    </p>
                )}

                {esAdminIncidencias && (
                    <p className="admin-incidencia-ayuda">
                        Modo administrador: haz click en un punto pequeño de la ruta para registrar un incidente.
                    </p>
                )}
            </div>

            <MapContainer
                center={posiciones[0]}
                zoom={13}
                minZoom={12}
                maxZoom={18}
                maxBounds={limitesArequipa}
                maxBoundsViscosity={1.0}
                scrollWheelZoom={true}
                className="ruta-mapa"
            >
                <TileLayer
                    attribution='&copy; OpenStreetMap contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <AjustarVista 
                    posiciones={
                        posicionUsuario 
                            ? [...posiciones, posicionUsuario] 
                            : posiciones
                    } 
                />

                <Polyline
                    positions={posiciones}
                    weight={6}
                    opacity={0.9}
                />
                {posicionUsuario && (
                    <CircleMarker
                        center={posicionUsuario}
                        radius={9}
                        pathOptions={{
                            color: "#991b1b",
                            fillColor: "#ef4444",
                            fillOpacity: 0.9,
                            weight: 3
                        }}
                    >
                        <Popup>
                            <strong>Tu ubicación actual</strong>
                        </Popup>
                    </CircleMarker>
                )}

                {/* Puntos pequeños solo para administradores */}
                {esAdminIncidencias &&
                    coordenadas.map((p) => (
                        <CircleMarker
                            key={`coord-${p.id_coordenada}`}
                            center={[
                                parseFloat(p.latitud),
                                parseFloat(p.longitud)
                            ]}
                            radius={4}
                            weight={1}
                            opacity={0.8}
                            fillOpacity={0.7}
                        >
                            <Popup>
                                <div className="incidencia-popup">
                                    <strong>Coordenada #{p.orden}</strong>
                                    <br />
                                    Sentido: {p.sentido || "No registrado"}
                                    <br />
                                    Lat: {p.latitud}
                                    <br />
                                    Lng: {p.longitud}

                                    <hr />

                                    <p>Registrar incidente:</p>

                                    <div className="incidencia-opciones">
                                        {Object.entries(tiposIncidencia).map(
                                            ([tipo, info]) => (
                                                <button
                                                    key={tipo}
                                                    type="button"
                                                    onClick={() =>
                                                        crearIncidencia(tipo, p)
                                                    }
                                                >
                                                    <span>{info.icono}</span>
                                                    {info.texto}
                                                </button>
                                            )
                                        )}
                                    </div>
                                </div>
                            </Popup>
                        </CircleMarker>
                    ))}

                {/* Marcadores de paraderos */}
                {coordenadas
                    .filter((p) => p.id_paradero && p.nombre)
                    .map((p, index) => (
                        <Marker
                            key={`${p.id_paradero}-${index}`}
                            position={[
                                parseFloat(p.latitud),
                                parseFloat(p.longitud)
                            ]}
                        >
                            <Popup>
                                <strong>{p.nombre}</strong>
                                <br />
                                Paradero {index + 1}
                            </Popup>
                        </Marker>
                    ))}

                {/* Marcadores de incidencias visibles para todos */}
                {incidencias.map((incidencia) => {
                    const info =
                        tiposIncidencia[incidencia.tipo] || {
                            icono: "⚠️",
                            texto: "Incidente"
                        };

                    return (
                        <Marker
                            key={`incidencia-${incidencia.id_incidencia}`}
                            position={[
                                parseFloat(incidencia.latitud),
                                parseFloat(incidencia.longitud)
                            ]}
                            icon={crearIconoIncidencia(incidencia.tipo)}
                        >
                            <Popup>
                                <div className="incidencia-popup">
                                    <strong>
                                        {info.icono} {info.texto}
                                    </strong>
                                    <br />

                                    {incidencia.descripcion && (
                                        <>
                                            {incidencia.descripcion}
                                            <br />
                                        </>
                                    )}

                                    Coordenada #{incidencia.orden}
                                    <br />
                                    Sentido: {incidencia.sentido}

                                    {esAdminIncidencias && (
                                        <>
                                            <hr />
                                            <button
                                                type="button"
                                                className="quitar-incidencia-btn"
                                                onClick={() =>
                                                    quitarIncidencia(
                                                        incidencia.id_incidencia
                                                    )
                                                }
                                            >
                                                Quitar incidencia
                                            </button>
                                        </>
                                    )}
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>
        </div>
    );
}