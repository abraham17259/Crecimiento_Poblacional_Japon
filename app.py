from flask import Flask, jsonify
from flask_cors import CORS
import numpy as np
from scipy.integrate import odeint

app = Flask(__name__)
CORS(app)

# Parámetros Base para Japón (Simplificado para Kanto y Resto)
# P = [P_kanto, P_resto]
def demographic_model(P, t):
    P_k = P[0]
    P_r = P[1]
    
    # Kanto params
    r_k = 0.04 * (1 - (t / 60))
    K_k = 45.0 + (t * 0.2 if t < 75 else 75 * 0.2 - (t - 75) * 0.1)
    
    # Resto params
    r_r = 0.02 * (1 - (t / 60))
    K_r = 60.0 - (t * 0.1)
    if K_r < 1: K_r = 1
    
    # Migración (Resto -> Kanto)
    M = P_r * 0.01 * (t / 100)
    
    # Ecuaciones diferenciales logísticas con migración acoplada
    dP_k_dt = r_k * P_k * (1 - P_k / K_k) + M
    dP_r_dt = r_r * P_r * (1 - P_r / K_r) - M
    
    return [dP_k_dt, dP_r_dt]

@app.route('/api/simulate', methods=['GET'])
def simulate():
    # Condiciones iniciales en 1950 (t=0)
    P0 = [15.0, 68.2] # 15M Kanto, 68.2M Resto
    t = np.linspace(0, 110, 111) # 1950 a 2060
    
    # Resolviendo ODE usando LSODA (equivalente a un RK adaptativo muy preciso)
    sol = odeint(demographic_model, P0, t)
    
    response = []
    for i, year_offset in enumerate(t):
        year = 1950 + int(year_offset)
        response.append({
            "year": year,
            "kanto": float(sol[i, 0]),
            "resto": float(sol[i, 1]),
            "total": float(sol[i, 0] + sol[i, 1])
        })
        
    return jsonify({
        "status": "success",
        "method": "scipy.integrate.odeint",
        "data": response
    })

if __name__ == '__main__':
    print("NEXUS TOKYO PYTHON ENGINE INICIADO")
    print("Escuchando en http://localhost:5000")
    app.run(debug=True, port=5000)
