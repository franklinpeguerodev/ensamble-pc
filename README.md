# Ensamble PC

Proyecto académico en monorepo. Tienda de componentes y accesorios de PC con precios en pesos dominicanos (RD$), frontend en React con Vite y backend MVC con Express y MongoDB.

## Arquitectura y carpetas

### Mapa del proyecto

```text
Ensamble PC/
├── README.md                       Guía para entender, ejecutar y probar el proyecto
├── .gitignore                      Archivos y carpetas que Git debe ignorar
│
├── frontend/                       Interfaz en React
│   ├── index.html                  Página que carga la aplicación
│   ├── cuenta.jsx                  Registro, inicio de sesión y perfil
│   ├── cuenta.css                  Estilos de esas pantallas
│   ├── vite.config.js              Conexión con la API durante el desarrollo
│   └── .env                        Puerto del frontend
│
├── backend/                        API en Express
│   ├── app.js                      Arranque del servidor y conexión a MongoDB
│   ├── routes/auth.js              Rutas de registro, acceso y sesión
│   ├── controllers/auth.js         Registro y validación de credenciales
│   ├── models/Usuario.js           Datos de la cuenta en MongoDB
│   ├── models/Sesion.js            Sesiones, revocación y vencimiento
│   ├── middlewares/auth.js         Verificación de sesión y permisos
│   ├── seed.js                     Creación manual de cuentas de prueba
│   └── .env                        Puerto, conexión a MongoDB y ajustes de sesión
│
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

## Cómo probar el proyecto en Windows

### Preparar el proyecto la primera vez

1. Necesitas Node.js 22.12 o posterior. Elige una base de datos MongoDB exclusiva para tus pruebas, en tu equipo o en un servicio como MongoDB Atlas. Si usas MongoDB en Windows, comprueba en **Servicios** que esté en ejecución.
2. Abre el proyecto en Visual Studio Code. En la carpeta `backend`, copia y pega el archivo `.env.example` y ponle a la copia el nombre `.env`. Si ya tienes un archivo `.env`, abre el que tienes.
3. Revisa las variables de entorno en `.env` y guarda tus cambios.

   | Variable | Qué va en este campo |
   |---|---|
   | `MONGODB_URI` | La dirección de conexión de la base de datos MongoDB que elegiste para las pruebas. Debe incluir el nombre de esa base. |
   | `PORT` | El número de puerto donde el servidor recibe las conexiones. Puedes dejar el que viene en la plantilla. |
   | `JWT_SECRET` | Una clave secreta, larga y aleatoria que el servidor usa para firmar y verificar los tokens de sesión. |
   | `JWT_EXPIRES_IN` | El tiempo que dura una sesión. Escribe una cantidad seguida de su unidad, como `m` para minutos o `h` para horas. |

4. En el Explorador de archivos de Windows, entra en la carpeta `backend`. Haz clic en la barra de direcciones, escribe `cmd` y pulsa **Enter**. En la ventana que se abre, escribe `npm install`, pulsa **Enter** y espera a que termine.
5. Comprueba que la base de datos indicada en `.env` sea exclusiva para la práctica. El siguiente paso reemplaza todos sus usuarios. En la misma ventana, ejecuta `npm run seed`. Cuando veas **Cuentas de prueba creadas**, las cuentas de abajo estarán listas.
6. En la carpeta `frontend`, copia `.env.example` como `.env` si aún no tienes ese archivo. La variable `FRONTEND_PORT` indica el puerto donde abrirás la tienda en el navegador. Puedes usar el de la plantilla o elegir otro disponible, distinto al del backend.
7. En el Explorador, entra en la carpeta `frontend`. Abre otra ventana escribiendo `cmd` en la barra de direcciones y pulsando **Enter**. Ejecuta `npm install` en esa ventana y deja las dos abiertas.

### Abrir la tienda y probar el acceso

1. En la ventana de `backend`, escribe `npm run dev` y pulsa **Enter**. Espera a que aparezca **Tienda disponible en** seguido de la dirección del servidor.
2. En la ventana de `frontend`, escribe `npm run dev` y pulsa **Enter**. Abre en tu navegador la dirección que aparece junto a **Local**. Mantén las dos ventanas abiertas mientras pruebas la tienda.
3. En **Iniciar sesión**, introduce el correo y la contraseña del cliente de la tabla y pulsa **Iniciar sesión**. Si aparece **Mi cuenta**, el acceso funciona. Pulsa **Cerrar sesión** para volver al formulario y probar la cuenta de administrador.


| Rol de prueba | Correo | Contraseña de prueba |
|---|---|---|
| admin | admin@tienda.test | AdminDemo123 |
| cliente | cliente@tienda.test | ClienteDemo123 |

La próxima vez, abre una ventana de comandos en cada carpeta como se explicó arriba y repite solo los pasos de **Abrir la tienda y probar el acceso**.

## Rutas y endpoints de la API

Para probar un endpoint, añade la ruta a la dirección que muestra el backend al arrancar.

| Método y ruta | Entrada | Respuesta |
|---|---|---|
| `POST /auth/registro` | JSON con nombre, email y password | 201 con usuario de rol cliente. 400 por datos inválidos y 409 por correo duplicado |
| `POST /auth/login` | JSON con email y password | 200 con token y usuario. 401 por credenciales incorrectas |
| `GET /auth/sesion` | Encabezado `Authorization: Bearer <token>` con el token recibido al iniciar sesión | 200 con usuario. 401 por sesión inválida o vencida |
| `POST /auth/logout` | Encabezado `Authorization: Bearer <token>` con el token de la sesión actual | 204 al revocar la sesión actual. 401 si ya terminó o el token es inválido |

El perfil público contiene id, nombre, email y rol. Los errores incluyen mensaje. El navegador guarda el token de sesión en sessionStorage bajo token. Al cerrar sesión, el backend revoca la sesión actual y el navegador elimina esa clave. Las sesiones de otros dispositivos siguen activas.

Cada login crea un documento en la colección `sesiones`, con el usuario, las fechas de creación y vencimiento y la fecha de revocación. El JWT contiene el identificador del usuario en `sub` y el de la sesión en `jti`. Las rutas protegidas comprueban la firma, el vencimiento y el estado de la sesión en MongoDB. Un índice TTL elimina las sesiones vencidas en segundo plano.

Los tokens emitidos antes de incorporar esta colección requieren iniciar sesión nuevamente.

En rutas protegidas, monta autenticar antes del controlador. Para las rutas administrativas, añade exigirRol('admin') después de autenticar. Para crear pedidos y consultar el historial, usa exigirRol('cliente') y toma el identificador de req.usuario._id. El middleware responde 403 cuando el rol carece de permiso.
