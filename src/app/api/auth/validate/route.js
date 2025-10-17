import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function GET(req) {
  try {
    const authHeader = req.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: "Token no proporcionado" }, { status: 401 });
    }

    const token = authHeader.substring(7); // Remover "Bearer "
    
    // Verificar y decodificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Si llegamos aquí, el token es válido
    return NextResponse.json({ 
      valid: true, 
      usuario: {
        id: decoded.id,
        nombre: decoded.nombre,
        correo: decoded.correo,
        rol: decoded.rol || 'admin' // Por defecto admin si no hay rol
      }
    }, { status: 200 });
    
  } catch (error) {
    console.error('Error validating token:', error);
    
    if (error.name === 'TokenExpiredError') {
      return NextResponse.json({ error: "Token expirado" }, { status: 401 });
    } else if (error.name === 'JsonWebTokenError') {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 });
    } else {
      return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
    }
  }
}