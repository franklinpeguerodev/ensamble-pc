# Ensamble PC

Proyecto académico en monorepo. Tienda de componentes y accesorios de PC con precios en pesos dominicanos (RD$), frontend en React con Vite y backend MVC con Express y MongoDB.

## Arquitectura y carpetas

### Mapa del proyecto

```text
Ensamble PC/
├── README.md                       Guía del proyecto y convenciones de trabajo
├── .gitignore                      Archivos y carpetas que Git debe ignorar
├── frontend/                       Base de la interfaz con React y Vite
│   ├── index.html                  Página inicial
│   ├── vite.config.js              Servidor de desarrollo y puerto
│   ├── package.json                Dependencias y comandos del frontend
│   └── .env.example                Plantilla del puerto del frontend
├── backend/                        Base de la API con Express y MongoDB
│   ├── app.js                      Arranque y conexión a MongoDB
│   ├── package.json                Dependencias y comandos del backend
│   └── .env.example                Plantilla de conexión y puerto
└── .github/
    └── PULL_REQUEST_TEMPLATE.md    Plantilla para los pull requests
```

## Reparto

| Módulo | Integrante | Alcance |
|---|---|---|
| Autenticación y usuarios | Asignado a Franklin Junior Peguero Perez 2025-2010| Registro, login, JWT, roles y pantallas de cuenta |
| Productos y catálogo | Asignado a Alexa Greilenny Bello Guzman 2025-1976 | CRUD, fotos, búsqueda, categorías, catálogo y detalle |
| Carrito y pedidos | Integrante por definir | Carrito en localStorage, checkout con sesión, stock, total e historial |
| Administración y documentación | Integrante por definir | Panel, cambios de estado, integración del seed, README e informe |

## Manera de trabajo

**Todo merge se hace mediante un pull request (PR).** Cada rama `feature/*` se integra en `develop` mediante su propio PR. Para publicar en producción, se abre otro PR de `develop` hacia `main`.

1. **Crea una rama por cambio.** Parte de `develop` actualizada y usa el formato `feature/<descripcion-breve>`, también para correcciones y documentación. Escribe el nombre en minúsculas, sin tildes y con guiones entre palabras. Por ejemplo, `feature/filtrar-productos-por-categoria`.
2. **Abre un pull request (PR) hacia `develop`.** Cada feature exige su propio PR. Prueba el cambio y usa un título que describa el resultado, como `feat(catalogo): agrega el filtro por categoría`. Completa la [plantilla del PR](.github/PULL_REQUEST_TEMPLATE.md) con el motivo, el alcance y los pasos para reproducir las pruebas.
3. **Valida la versión integrada.** En `develop` se reúnen las funcionalidades que ya se probaron en sus ramas y siguen pendientes de aprobación para producción. Comprueba que funcionen juntas antes de solicitar esa aprobación.
4. **Publica mediante un PR de `develop` hacia `main`.** `main` representa producción. Fusiona el PR únicamente cuando la versión completa haya pasado todas las pruebas y recibido la aprobación para publicarse.

### Nombres de ramas

Cada cambio usa una rama con el prefijo `feature/`, creada desde `develop`. Este formato también se aplica a correcciones, pruebas y documentación.

| Regla | Ejemplo |
|---|---|
| Usa `feature/<descripcion-breve>` | `feature/cerrar-sesion` |
| Escribe en minúsculas, sin espacios ni tildes, con guiones entre palabras | `feature/corregir-validacion-correo` |
| Describe el propósito del cambio | `feature/documentar-instalacion` |

`develop` y `main` conservan sus nombres como ramas de integración y producción.

### Mensajes de commits

Usa el formato `tipo(alcance): descripcion`. El alcance es opcional y señala la parte afectada, como `auth`, `frontend`, `backend` o `readme`. Escribe el tipo y el alcance en minúsculas. Redacta la descripción en español, con un verbo en imperativo y sin punto final.

| Prefijo | Cuándo usarlo | Ejemplo |
|---|---|---|
| `feat` | Agrega una funcionalidad | `feat(auth): agrega el cierre de sesión` |
| `fix` | Corrige un error | `fix(auth): rechaza las sesiones revocadas` |
| `docs` | Actualiza documentación | `docs(readme): explica la estructura de carpetas` |
| `refactor` | Reorganiza código conservando su comportamiento | `refactor(auth): simplifica la validación de credenciales` |
| `test` | Agrega o modifica pruebas | `test(auth): verifica el cierre de sesión` |
| `style` | Ajusta el formato del código | `style(backend): corrige la indentación` |
| `chore` | Realiza tareas de mantenimiento o configuración | `chore(frontend): configura el puerto de desarrollo` |

Cada commit debe agrupar cambios relacionados con un mismo propósito. Usa también este formato para el título del PR.

### Ejemplo de un cambio completo

| Paso | Nombre o mensaje |
|---|---|
| Rama creada desde `develop` | `feature/cerrar-sesion` |
| Commit | `feat(auth): agrega el cierre de sesión` |
| Título del PR | `feat(auth): agrega el cierre de sesión` |
| Origen y destino del PR | `feature/cerrar-sesion` → `develop` |

## Cómo ejecutar la estructura inicial en Windows

1. Necesitas Node.js 22.12 o posterior y una base MongoDB de tu elección disponible para las pruebas.
2. Abre el proyecto en Visual Studio Code. En cada carpeta, backend y frontend, copia el archivo .env.example y llama .env a la copia.
3. En backend/.env, completa MONGODB_URI con la conexión a tu base. PORT indica el puerto del backend. En frontend/.env, FRONTEND_PORT indica el puerto del frontend. Puedes conservar los puertos de las plantillas.
4. En el Explorador de Windows, entra en backend, escribe cmd en la barra de direcciones y pulsa Enter. Ejecuta npm install y, cuando termine, npm run dev. Espera a ver la dirección del servidor.
5. Abre otra ventana de comandos de la misma manera en frontend. Ejecuta npm install y luego npm run dev. Abre en el navegador la dirección que aparece junto a Local y mantén ambas ventanas abiertas.

La página inicial muestra el nombre del proyecto. Las funcionalidades se incorporan mediante sus ramas feature y sus PR hacia develop.
