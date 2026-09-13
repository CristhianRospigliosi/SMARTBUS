import { useEffect, useRef } from "react";
import { loadGoogleMaps } from "./loadGoogleMaps";

export default function GooglePlaceInput({ label, value, setValue, onSelect }) {
    const inputRef = useRef(null);

    useEffect(() => {
        let listener = null;
        let cancelled = false;

        loadGoogleMaps()
            .then((google) => {
                if (cancelled || !inputRef.current) return;

                const arequipaBounds = new google.maps.LatLngBounds(
                    new google.maps.LatLng(-16.55, -71.70),
                    new google.maps.LatLng(-16.25, -71.35)
                );

                const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
                    bounds: arequipaBounds,
                    componentRestrictions: { country: "pe" },
                    fields: ["place_id", "name", "formatted_address", "geometry"],
                    strictBounds: true
                });

                listener = autocomplete.addListener("place_changed", () => {
                    const place = autocomplete.getPlace();

                    if (!place.geometry || !place.geometry.location) {
                        alert("No se pudo obtener la ubicación seleccionada.");
                        return;
                    }

                    const punto = {
                        nombre: place.name || place.formatted_address,
                        direccion: place.formatted_address,
                        latitud: place.geometry.location.lat(),
                        longitud: place.geometry.location.lng(),
                        place_id: place.place_id
                    };

                    setValue(punto.nombre);
                    onSelect(punto);

                    console.log("Lugar seleccionado:", punto);
                });
            })
            .catch((error) => {
                console.error("Error cargando Google Maps:", error);
            });

        return () => {
            cancelled = true;
            if (listener) listener.remove();
        };
    }, [setValue, onSelect]);

    return (
        <div className="route-input-group">
            <label>{label}</label>

            <input
                ref={inputRef}
                type="text"
                value={value}
                onChange={(e) => {
                    setValue(e.target.value);
                    onSelect(null);
                }}
                placeholder="Busca una avenida, calle o lugar"
            />
        </div>
    );
}