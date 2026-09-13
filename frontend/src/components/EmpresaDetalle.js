import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./ciudad.css";
import RutaMapa from "./RutaMapa";
import headerEmpresas from "./imagenes_f/graficos.png";
import imagenRuta from "./imagenes_f/graficos.png";
import headerEmpresas_2 from "./imagenes_f/arq_masivo.png";
import headerEmpresas_3 from "./imagenes_f/mega_bus.png";
import headerEmpresas_4 from "./imagenes_f/emirasetran.png";

/*
    Todo queda dentro de EmpresaDetalle.
    Aquí puedes asociar cada empresa con una imagen.
*/
const informacionEmpresas = [
    {
        id_empresa: 1,
        nombre: "Empresa de Transportes Alto Selva Alegre",
        descripcion:
            "Empresa de transporte urbano que conecta Alto Selva Alegre, Miraflores, el centro histórico y distintas zonas importantes de Arequipa.",
        imagenCabecera: headerEmpresas,
        imagenEmpresa: headerEmpresas,
        disponible: true
    },
    {
        id_empresa: 2,
        nombre: "Empresa de Transportes AQP Masivo S.A.C.",
        descripcion:
            "Empresa de transporte urbano que cubre la Ruta T6 entre Paucarpata y José Luis Bustamante y Rivero, conectando avenidas principales y paraderos importantes de Arequipa.",
        imagenCabecera: headerEmpresas_2,
        imagenEmpresa: headerEmpresas_2,
        disponible: true
    },
    {
        id_empresa: 3,
        nombre: "Empresa de Transportes Mega Bus",
        descripcion:
            "Empresa de transporte urbano disponible próximamente en SmartBus.",
        imagenCabecera: headerEmpresas_3,
        imagenEmpresa: headerEmpresas_3,
        disponible: true
    },
    {
        id_empresa: 4,
        nombre: "Emarsistran",
        descripcion:
            "Empresa de transporte urbano disponible próximamente en SmartBus.",
        imagenCabecera: headerEmpresas_4,
        imagenEmpresa: headerEmpresas_4,
        disponible: true
    }
];

export default function EmpresaDetalle({
    empresa,
    rutasEmpresa,
    rutaSeleccionada,
    setRutaSeleccionada,
    user
}) {
    const location = useLocation();
    const navigate = useNavigate();
    const { id_empresa } = useParams();

    const reelRef = useRef(null);

    const empresaInicial =
        location.state?.empresa ||
        empresa ||
        JSON.parse(sessionStorage.getItem("empresaSeleccionada"));

    const rutasIniciales =
        location.state?.rutas ||
        rutasEmpresa ||
        JSON.parse(sessionStorage.getItem("rutasEmpresa")) ||
        [];

    const rutaInicial =
        location.state?.rutaSeleccionada ||
        rutaSeleccionada ||
        JSON.parse(sessionStorage.getItem("rutaSeleccionada")) ||
        rutasIniciales[0] ||
        null;

    const [empresaActual, setEmpresaActual] = useState(empresaInicial);
    const [rutasActuales, setRutasActuales] = useState(rutasIniciales);
    const [rutaActual, setRutaActual] = useState(rutaInicial);
    const [empresaActivaId, setEmpresaActivaId] = useState(
        empresaInicial?.id_empresa || id_empresa
    );
    const [cargandoEmpresa, setCargandoEmpresa] = useState(false);

    const infoVisualEmpresa =
        informacionEmpresas.find(
            (item) => Number(item.id_empresa) === Number(empresaActivaId)
        ) || informacionEmpresas[0];

    const imagenCabecera =
        infoVisualEmpresa?.imagenCabecera || headerEmpresas;

    const imagenEmpresa =
        infoVisualEmpresa?.imagenEmpresa || headerEmpresas;

    const descripcionEmpresa =
        infoVisualEmpresa?.descripcion ||
        "Rutas y recorridos disponibles en SmartBus.";

    const cargarEmpresaPorId = async (idEmpresa, cambiarUrl = true) => {
        const infoEmpresaReel = informacionEmpresas.find(
            (item) => Number(item.id_empresa) === Number(idEmpresa)
        );

        if (infoEmpresaReel && !infoEmpresaReel.disponible) {
            alert("Esta empresa estará disponible próximamente.");
            return;
        }

        try {
            setCargandoEmpresa(true);

            const res = await axios.get(
                `http://localhost:80/api_2/empresa-completa/${idEmpresa}`
            );

            console.log("RESPUESTA COMPLETA:", res.data);
            console.log("RUTAS QUE LLEGAN:", res.data.rutas);
            console.log("PRIMERA RUTA:", res.data.rutas?.[0]);
            console.log("IMAGEN DE LA PRIMERA RUTA:", res.data.rutas?.[0]?.imagen_url);
            
            if (res.data.status !== 1) {
                alert("No se encontró información de la empresa.");
                return;
            }

            const empresaCargada = res.data.empresa;
            const rutasCargadas = res.data.rutas || [];
            const primeraRuta = rutasCargadas.length > 0 ? rutasCargadas[0] : null;

            setEmpresaActual(empresaCargada);
            setRutasActuales(rutasCargadas);
            setRutaActual(primeraRuta);
            setEmpresaActivaId(idEmpresa);

            if (setRutaSeleccionada) {
                setRutaSeleccionada(primeraRuta);
            }

            sessionStorage.setItem(
                "empresaSeleccionada",
                JSON.stringify(empresaCargada)
            );
            sessionStorage.setItem(
                "rutasEmpresa",
                JSON.stringify(rutasCargadas)
            );
            sessionStorage.setItem(
                "rutaSeleccionada",
                JSON.stringify(primeraRuta)
            );

            if (cambiarUrl) {
                navigate(`/empresa/${idEmpresa}`);
            }
        } catch (error) {
            console.error("Error cargando empresa:", error);
            alert("No se pudo cargar la información de la empresa.");
        } finally {
            setCargandoEmpresa(false);
        }
    };

    useEffect(() => {
        if (
            id_empresa &&
            (!empresaActual ||
                Number(empresaActual.id_empresa) !== Number(id_empresa))
        ) {
            cargarEmpresaPorId(id_empresa, false);
        }
    }, [id_empresa]);

    const seleccionarRuta = (ruta) => {
        setRutaActual(ruta);

        if (setRutaSeleccionada) {
            setRutaSeleccionada(ruta);
        }

        sessionStorage.setItem("rutaSeleccionada", JSON.stringify(ruta));
    };

    const scrollLeft = () => {
        reelRef.current.scrollBy({ left: -300, behavior: "smooth" });
    };

    const scrollRight = () => {
        reelRef.current.scrollBy({ left: 300, behavior: "smooth" });
    };

    
    if (!empresaActual) {
        return (
            <div className="ciudad-container">
                <section
                    className="ciudad-hero"
                    style={{ backgroundImage: `url(${imagenCabecera})` }}
                >
                    <div className="ciudad-overlay">
                        <h1>Empresa no encontrada</h1>
                        <p>No se pudo cargar la información de la empresa.</p>
                    </div>
                </section>

                <div className="no-encontrado">
                    Empresa ID: {id_empresa}
                </div>
            </div>
        );
    }
console.log("RUTA ACTUAL EN PANTALLA:", rutaActual);
console.log("IMAGEN_URL ACTUAL:", rutaActual?.imagen_url);
console.log("SRC FINAL QUE USA LA IMAGEN:", rutaActual?.imagen_url || imagenRuta);
    return (
        <div className="ciudad-container">
            {/* --- HEADER --- */}
            <section
                className="ciudad-hero"
                style={{ backgroundImage: `url(${imagenCabecera})` }}
            >
                <div className="ciudad-overlay">
                    <h1>{empresaActual.nombre}</h1>
                    <p>{descripcionEmpresa}</p>

                </div>
            </section>

            {/* --- REEL DE EMPRESAS --- */}
            <section className="empresa-reel-section">
                <h2>Empresas disponibles</h2>

                <div className="reel-container empresa-reel-container">
                    <button className="arrow left" onClick={scrollLeft}>
                        ❮
                    </button>

                    <div className="reel empresa-reel" ref={reelRef}>
                        {informacionEmpresas.map((empresaReel) => (
                            <div
                                key={empresaReel.id_empresa}
                                className={`reel-item empresa-reel-item ${
                                    Number(empresaActivaId) ===
                                    Number(empresaReel.id_empresa)
                                        ? "empresa-reel-activa"
                                        : ""
                                } ${
                                    !empresaReel.disponible
                                        ? "empresa-reel-deshabilitada"
                                        : ""
                                }`}
                                onClick={() =>
                                    cargarEmpresaPorId(empresaReel.id_empresa)
                                }
                            >
                                <img
                                    src={empresaReel.imagenEmpresa}
                                    alt={empresaReel.nombre}
                                />

                                <p>{empresaReel.nombre}</p>

                                {!empresaReel.disponible && (
                                    <span>Próximamente</span>
                                )}
                            </div>
                        ))}
                    </div>

                    <button className="arrow right" onClick={scrollRight}>
                        ❯
                    </button>
                </div>
            </section>

            {/* --- BOTONES DE RUTAS --- */}
            <section className="rutas-botones-section">
                <h2>Rutas de {empresaActual.nombre}</h2>

                {cargandoEmpresa ? (
                    <p>Cargando rutas...</p>
                ) : rutasActuales.length > 0 ? (
                    <div className="rutas-botones">
                        {rutasActuales.map((ruta) => (
                            <button
                                key={ruta.id_ruta}
                                className={`ruta-boton ${
                                    rutaActual &&
                                    Number(rutaActual.id_ruta) ===
                                        Number(ruta.id_ruta)
                                        ? "ruta-boton-activo"
                                        : ""
                                }`}
                                onClick={() => seleccionarRuta(ruta)}
                            >
                                {ruta.nombre_ruta}
                            </button>
                        ))}
                    </div>
                ) : (
                    <p>No hay rutas registradas para esta empresa.</p>
                )}
            </section>

            {/* --- INFORMACIÓN DE LA RUTA SELECCIONADA --- */}
            {rutaActual && (
                <section className="resultado-container">
                    <div className="resultado-card">
                        <div className="resultado-imagen">
                            <img
                                src={`${rutaActual.imagen_url}?v=${Date.now()}`}
                                alt={rutaActual.nombre_ruta}
                                onLoad={() => {
                                    console.log("IMAGEN CARGADA CORRECTAMENTE:", rutaActual.imagen_url);
                                }}
                                onError={() => {
                                    console.log("ERROR CARGANDO IMAGEN:", rutaActual.imagen_url);
                                }}
                            />
                        </div>

                        <div className="resultado-info">
                            <h2>{rutaActual.nombre_ruta}</h2>

                            <p className="descripcion">
                                Esta ruta conecta{" "}
                                <strong>{rutaActual.dstrto_orgen}</strong> con{" "}
                                <strong>{rutaActual.dstrto_dstno}</strong>.
                            </p>

                            <div className="resultado-detalles">
                                <p>
                                    <strong>Origen:</strong>{" "}
                                    {rutaActual.dstrto_orgen}
                                </p>

                                <p>
                                    <strong>Destino:</strong>{" "}
                                    {rutaActual.dstrto_dstno}
                                </p>

                                <p>
                                    <strong>Distancia:</strong>{" "}
                                    {rutaActual.dstncia_km} km
                                </p>

                                <p>
                                    <strong>Duración estimada:</strong>{" "}
                                    {rutaActual.drcion_estmda}
                                </p>

                                <p>
                                    <strong>Paraderos registrados:</strong>{" "}
                                    {rutaActual.paraderos
                                        ? rutaActual.paraderos.length
                                        : 0}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            )}
            
            {/* --- MAPA DE LA RUTA SELECCIONADA --- */}
            {rutaActual && <RutaMapa ruta={rutaActual} user={user} />}

            
        </div>
    );
}