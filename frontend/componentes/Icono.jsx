// Centraliza los dibujos para mantener el mismo estilo en navegación, formularios y perfil.
const trazos = {
  usuario: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></>,
  correo: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 6 9 7 9-7" /></>,
  candado: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  ojo: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  ocultar: <><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.5 5.3A12 12 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-3.2 4.1M6.2 6.2A20 20 0 0 0 2 12s3.5 7 10 7a12 12 0 0 0 5.8-1.5" /></>,
  entrar: <><path d="M14 4h5v16h-5M3 12h11m-4-4 4 4-4 4" /></>,
  salir: <><path d="M10 4H5v16h5m0-8h11m-4-4 4 4-4 4" /></>,
  escudo: <path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z" />
}

export default function Icono({ nombre, ...props }) {
  // Los textos de los enlaces y botones ya dan el nombre accesible; el icono es decorativo.
  // currentColor hereda el color del contenedor; props permite ajustar el tamaño en cada vista.
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    {trazos[nombre]}
  </svg>
}
