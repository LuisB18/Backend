import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

const SECRET = process.env.JWT_SECRET || 'mi_clave_secreta_10102007';

export const login = async (req, res) => {
    try {
        const { usuario, contraseña } = req.body;

        // 1. Intentar validar las credenciales contra la base de datos
        let usuarioValido = false;
        try {
            const [rows] = await pool.query(
                'SELECT * FROM usuarios WHERE email = ? OR nombre = ?',
                [usuario, usuario]
            );

            if (rows.length > 0) {
                const dbUser = rows[0];
                // Comparación en texto plano según la creación de usuario actual
                if (dbUser.password === contraseña) {
                    usuarioValido = true;
                }
            }
        } catch (dbError) {
            console.error("Error al consultar la base de datos durante el login:", dbError);
            // Si hay un error de base de datos (por ejemplo, tabla no existe aún),
            // permitimos continuar para verificar el fallback de administrador
        }

        // 2. Si no se validó contra la DB, usar las credenciales fijas como fallback
        if (!usuarioValido) {
            if (usuario !== 'admin' || contraseña !== 'admin123') {
                return res.status(401).json({ error: 'Credenciales incorrectas' });
            }
        }

        // Generar token JWT
        const token = jwt.sign(
            { usuario },
            SECRET,
            { expiresIn: '2h' }
        );

        res.json({ token });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};