"use client";

import { useState } from "react";
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import MuiCard from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { styled, createTheme, ThemeProvider } from '@mui/material/styles';

// Tema personalizado que coincide con tu paleta
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#3b82f6', 
      light: '#60a5fa',
      dark: '#1d4ed8',
    },
    secondary: {
      main: '#06b6d4', 
      light: '#22d3ee',
      dark: '#0891b2',
    },
    background: {
      default: '#0f172a', // slate-900
      paper: 'rgba(15, 23, 42, 0.95)', // slate-900 con transparencia
    },
    text: {
      primary: '#f8fafc', // texto blanco
      secondary: 'rgba(248, 250, 252, 0.7)',
    },
  },
  components: {
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            transition: 'all 0.3s ease',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              borderColor: 'rgba(59, 130, 246, 0.5)',
            },
            '&.Mui-focused': {
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderColor: '#3b82f6',
              boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
            },
          },
          '& .MuiInputLabel-root': {
            color: 'rgba(248, 250, 252, 0.7)',
          },
          '& .MuiInputBase-input': {
            color: '#f8fafc',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        contained: {
          borderRadius: '12px',
          textTransform: 'none',
          fontSize: '1rem',
          fontWeight: 600,
          padding: '14px 28px',
          background: 'linear-gradient(135deg, #1e40af 0%, #0891b2 100%)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.39)',
          '&:hover': {
            background: 'linear-gradient(135deg, #1d4ed8 0%, #0e7490 100%)',
            boxShadow: '0 6px 20px 0 rgba(59, 130, 246, 0.5)',
            transform: 'translateY(-1px)',
          },
          '&:disabled': {
            background: 'rgba(148, 163, 184, 0.3)',
            color: 'rgba(248, 250, 252, 0.5)',
          }
        },
      },
    },
  },
});

const Card = styled(MuiCard)(({ theme }) => ({
  background: 'rgba(15, 23, 42, 0.95)', // slate-900 con transparencia
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: '24px',
  boxShadow: `
    0 25px 50px -12px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(59, 130, 246, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.1)
  `,
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  maxWidth: '420px',
  padding: theme.spacing(4),
  gap: theme.spacing(2.5),
  margin: 'auto',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '1px',
    background: 'linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.8), transparent)',
  },
}));

const SignUpContainer = styled(Stack)(({ theme }) => ({
  minHeight: '100vh',
  padding: theme.spacing(2),
  background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
  position: 'relative',
  margin: '-1.5rem -2rem',
  [theme.breakpoints.up('lg')]: {
    margin: '-2rem',
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: '20%',
    left: '-10%',
    width: '40%',
    height: '60%',
    background: 'radial-gradient(ellipse, rgba(59, 130, 246, 0.15) 0%, transparent 70%)',
    filter: 'blur(60px)',
    pointerEvents: 'none',
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    bottom: '10%',
    right: '-10%',
    width: '50%',
    height: '70%',
    background: 'radial-gradient(ellipse, rgba(6, 182, 212, 0.1) 0%, transparent 70%)',
    filter: 'blur(80px)',
    pointerEvents: 'none',
  },
}));

const StyledFormLabel = styled(FormLabel)(({ theme }) => ({
  color: 'rgba(248, 250, 252, 0.9)',
  fontSize: '0.875rem',
  fontWeight: 600,
  letterSpacing: '0.025em',
  marginBottom: theme.spacing(1),
}));

export default function RegistrarUsuario() {
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [correo, setCorreo] = useState("");
  const [contraseña, setContraseña] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Estados para validación
  const [nombreError, setNombreError] = useState(false);
  const [apellidoError, setApellidoError] = useState(false);
  const [correoError, setCorreoError] = useState(false);
  const [contraseñaError, setContraseñaError] = useState(false);

  const validateInputs = () => {
    let isValid = true;

    // Validar nombre
    if (!nombre.trim() || nombre.length < 2) {
      setNombreError(true);
      isValid = false;
    } else {
      setNombreError(false);
    }

    // Validar apellido
    if (!apellido.trim() || apellido.length < 2) {
      setApellidoError(true);
      isValid = false;
    } else {
      setApellidoError(false);
    }

    // Validar correo
    if (!correo || !/\S+@\S+\.\S+/.test(correo)) {
      setCorreoError(true);
      isValid = false;
    } else {
      setCorreoError(false);
    }

    // Validar contraseña
    if (!contraseña || contraseña.length < 6) {
      setContraseñaError(true);
      isValid = false;
    } else {
      setContraseñaError(false);
    }

    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateInputs()) {
      setError("Por favor corrige los errores en el formulario");
      return;
    }

    setMensaje("");
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3001/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ nombre, apellido, correo, contraseña }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setMensaje("Usuario registrado exitosamente");
        // Limpiar formulario
        setNombre("");
        setApellido("");
        setCorreo("");
        setContraseña("");
        // Limpiar errores
        setNombreError(false);
        setApellidoError(false);
        setCorreoError(false);
        setContraseñaError(false);
      } else {
        setError(data.error || "Error al registrar usuario");
      }
    } catch (err) {
      setError("Error de conexión al servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <SignUpContainer direction="column" justifyContent="center">
        <Card variant="outlined">
          {/* Header futurista con icono animado */}
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center', 
            textAlign: 'center',
            mb: 2 
          }}>
            <Box sx={{ 
              position: 'relative',
              mb: 2,
              p: 2,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(6, 182, 212, 0.2))',
              border: '2px solid rgba(59, 130, 246, 0.3)',
              '&::before': {
                content: '""',
                position: 'absolute',
                inset: '-2px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
                mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                maskComposite: 'subtract',
                animation: 'pulse 2s infinite',
              }
            }}>
              <PersonAddIcon sx={{ 
                fontSize: 48, 
                color: '#3b82f6',
                filter: 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.5))'
              }} />
            </Box>
            
            <Typography
              component="h1"
              variant="h3"
              sx={{ 
                fontSize: 'clamp(1.75rem, 5vw, 2.5rem)',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #f8fafc 0%, #3b82f6 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.025em',
                mb: 1
              }}
            >
              Registrar Usuario
            </Typography>

            <Typography 
              variant="body1" 
              sx={{ 
                color: 'rgba(248, 250, 252, 0.7)',
                fontSize: '1rem',
                letterSpacing: '0.025em'
              }}
            >
            Registra nuevos usuarios
            </Typography>
          </Box>

          {/* Mensajes de estado */}
          {mensaje && (
            <Alert 
              severity="success" 
              sx={{ 
                mb: 3,
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                borderColor: 'rgba(34, 197, 94, 0.3)',
                color: '#22c55e',
                borderRadius: '12px',
                '& .MuiAlert-icon': {
                  color: '#22c55e'
                }
              }}
            >
              {mensaje}
            </Alert>
          )}
          
          {error && (
            <Alert 
              severity="error" 
              sx={{ 
                mb: 3,
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                borderColor: 'rgba(239, 68, 68, 0.3)',
                color: '#ef4444',
                borderRadius: '12px',
                '& .MuiAlert-icon': {
                  color: '#ef4444'
                }
              }}
            >
              {error}
            </Alert>
          )}

          {/* Formulario */}
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}
          >
            {/* Fila de nombre y apellido */}
            <Box sx={{ 
              display: 'grid', 
              gap: 2, 
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }
            }}>
              <FormControl fullWidth>
                <StyledFormLabel htmlFor="nombre">Nombre *</StyledFormLabel>
                <TextField
                  autoComplete="given-name"
                  name="nombre"
                  required
                  fullWidth
                  id="nombre"
                  placeholder="Ej: Juan"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  error={nombreError}
                  helperText={nombreError ? 'Mínimo 2 caracteres' : ''}
                  variant="outlined"
                />
              </FormControl>

              <FormControl fullWidth>
                <StyledFormLabel htmlFor="apellido">Apellido *</StyledFormLabel>
                <TextField
                  autoComplete="family-name"
                  name="apellido"
                  required
                  fullWidth
                  id="apellido"
                  placeholder="Ej: Pérez"
                  value={apellido}
                  onChange={(e) => setApellido(e.target.value)}
                  error={apellidoError}
                  helperText={apellidoError ? 'Mínimo 2 caracteres' : ''}
                  variant="outlined"
                />
              </FormControl>
            </Box>

            {/* Correo electrónico */}
            <FormControl>
              <StyledFormLabel htmlFor="correo">Correo Electrónico *</StyledFormLabel>
              <TextField
                required
                fullWidth
                id="correo"
                placeholder="usuario@medify.com"
                name="correo"
                autoComplete="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                error={correoError}
                helperText={correoError ? 'Formato de email inválido' : ''}
                variant="outlined"
              />
            </FormControl>

            {/* Contraseña */}
            <FormControl>
              <StyledFormLabel htmlFor="contraseña">Contraseña *</StyledFormLabel>
              <TextField
                required
                fullWidth
                name="contraseña"
                placeholder="••••••••"
                type="password"
                id="contraseña"
                autoComplete="new-password"
                value={contraseña}
                onChange={(e) => setContraseña(e.target.value)}
                error={contraseñaError}
                helperText={contraseñaError ? 'Mínimo 6 caracteres' : ''}
                variant="outlined"
              />
            </FormControl>

            {/* Botón de registro futurista */}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                mt: 2,
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: '-100%',
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
                  transition: 'left 0.5s',
                },
                '&:hover::before': {
                  left: '100%',
                }
              }}
            >
              {loading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 20,
                      height: 20,
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                      borderTop: '2px solid white',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                      '@keyframes spin': {
                        '0%': { transform: 'rotate(0deg)' },
                        '100%': { transform: 'rotate(360deg)' },
                      },
                    }}
                  />
                  Registrando...
                </Box>
              ) : (
                'Registrar Usuario'
              )}
            </Button>
          </Box>

          {/* Footer informativo */}
          <Box sx={{ 
            mt: 3, 
            pt: 3, 
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            textAlign: 'center' 
          }}>
            <Typography 
              variant="body2" 
              sx={{ 
                color: 'rgba(248, 250, 252, 0.6)',
                fontSize: '0.875rem',
                letterSpacing: '0.025em'
              }}
            >
            Solo administradores autorizados pueden crear cuentas
            </Typography>
          </Box>
        </Card>
      </SignUpContainer>
    </ThemeProvider>
  );
}