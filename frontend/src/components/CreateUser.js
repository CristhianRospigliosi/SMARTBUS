import { useState } from "react"; 
import axios from "axios";
import { useNavigate } from "react-router-dom";
import './registro.css';

export default function ListUsers() {
    const navigate = useNavigate();

    const [inputs, setInputs] = useState({});
    const [alert, setAlert] = useState(null);

    const handleChange = (event) => {
        const name = event.target.name;
        const value = event.target.value;
        setInputs(values => ({...values, [name]: value}));
    }

    const handleSubmit = (event) => {
        event.preventDefault();

        axios.post('http://localhost:80/api_2/users/save', inputs).then(function(response){
            if (response.data.status === 1) {
                setAlert({ type: "success", message: response.data.message });
                setTimeout(() => navigate('/user/login'), 1500);
            } else {
                setAlert({ type: "error", message: response.data.message });
            }
        });
    };

    return (
        <div className="register-page">
            <div className="register-card">
                <h2>Crea tu cuenta</h2>

                {alert && (
                    <div style={{
                        color: alert.type === "error" ? "red" : "green",
                        marginBottom: "15px",
                        fontWeight: "bold"
                    }}>
                        {alert.message}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="register-group">
                        <label>DNI:</label>
                        <input
                            type="text"
                            name="dni"
                            onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '').slice(0, 8);
                                handleChange({ target: { name: 'dni', value: val } });
                            }}
                            value={inputs.dni || ''}
                            placeholder="Ingresa tu DNI"
                            maxLength={8}
                        />
                        {inputs.dni && inputs.dni.length < 8 && (
                            <span className="register-warning">⚠ El DNI debe tener exactamente 8 dígitos</span>
                        )}
                    </div>

                    <div className="register-group">
                        <label>Nombre:</label>
                        <input type="text" name="name" onChange={handleChange} placeholder="Ingresa tu nombre" />
                    </div>

                    <div className="register-group">
                        <label>Apellido:</label>
                        <input type="text" name="apellido" onChange={handleChange} placeholder="Ingresa tu apellido" />
                    </div>

                    <div className="register-group">
                        <label>Nombre de Usuario:</label>
                        <input type="text" name="username" onChange={handleChange} placeholder="Ingresa tu nombre de usuario" />
                    </div>

                    <div className="register-group">
                        <label>Número:</label>
                        <input
                            type="text"
                            name="numero"
                            onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '').slice(0, 9);
                                handleChange({ target: { name: 'numero', value: val } });
                            }}
                            value={inputs.numero || ''}
                            placeholder="Ingresa tu número"
                            maxLength={9}
                        />
                        {inputs.numero && inputs.numero.length < 9 && (
                            <span className="register-warning">⚠ El número debe tener 9 dígitos</span>
                        )}
                    </div>

                    <div className="register-group">
                        <label>Correo electrónico:</label>
                        <input
                            type="email"
                            name="email"
                            onChange={handleChange}
                            pattern="^[^@]+@[^@]+\.[a-zA-Z]{2,}$"
                            title="Ingresa un correo válido, como ejemplo@correo.com"
                            placeholder="Ingresa tu correo"
                        />
                    </div>

                    <div className="register-group">
                        <label>Contraseña:</label>
                        <input type="password" name="contrasena" onChange={handleChange} placeholder="Crea una contraseña" />
                    </div>

                    <button type="submit" className="btn-register">Crear cuenta</button>
                </form>
            </div>
        </div>
    )
}