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
│   ├── app.jsx                     Navegación entre catálogo, detalle y cuenta
│   ├── vistas/cuenta.jsx           Registro, inicio de sesión y perfil
│   ├── vistas/catalogo.jsx         Catálogo público y detalle de producto
│   ├── app.css                     Estilos del catálogo y navegación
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
│   ├── models/Producto.js          Datos y validación de productos
│   ├── controllers/productos.js    CRUD, búsqueda y categorías
│   ├── routes/productos.js         API pública y escrituras administrativas
│   ├── middlewares/imagen.js       Recepción y validación de fotos con multer
│   ├── uploads/                   Fotos locales incluidas en el ZIP
│   ├── seed.js                     Cuentas y seis productos de prueba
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
5. Comprueba que la base de datos indicada en `.env` sea exclusiva para la práctica. El siguiente paso reemplaza sus usuarios y productos y elimina sus sesiones. En la misma ventana, ejecuta `npm run seed`. Cuando veas **Cuentas de prueba creadas** y **Seis productos de prueba creados con fotos locales**, estarán listos los datos. Repetirlo conserva seis productos sin duplicados; sus identificadores son estables. La limpieza de pedidos queda pendiente de integrar ese módulo.
6. En la carpeta `frontend`, copia `.env.example` como `.env` si aún no tienes ese archivo. La variable `FRONTEND_PORT` indica el puerto donde abrirás la tienda en el navegador. Puedes usar el de la plantilla o elegir otro disponible, distinto al del backend.
7. En el Explorador, entra en la carpeta `frontend`. Abre otra ventana escribiendo `cmd` en la barra de direcciones y pulsando **Enter**. Ejecuta `npm install` en esa ventana y deja las dos abiertas.

### Abrir la tienda y probar el acceso

1. En la ventana de `backend`, escribe `npm run dev` y pulsa **Enter**. Espera a que aparezca **Tienda disponible en** seguido de la dirección del servidor.
2. En la ventana de `frontend`, escribe `npm run dev` y pulsa **Enter**. Abre en tu navegador la dirección que aparece junto a **Local**. Mantén las dos ventanas abiertas mientras pruebas la tienda.
3. La primera vista es **Iniciar sesión**. Introduce el correo y la contraseña del cliente de la tabla y pulsa **Iniciar sesión**: se abrirá el catálogo. Entra a **Mi cuenta** para ver tu nombre o cerrar sesión y probar la cuenta de administrador. El catálogo también se puede abrir directamente en `/catalogo` sin sesión; el login inicial no restringe su lectura pública.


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

## Productos y catálogo

Módulo de Alexa Greilenny Bello Guzman y su equipo. Todos los precios son números en pesos dominicanos y la interfaz los muestra con el prefijo **RD$**. Los precios del seed son ficticios para la práctica.

### API de productos

| Método y ruta | Acceso y entrada | Respuesta correcta |
|---|---|---|
| `GET /productos` | Público. Opcionales: `buscar` (parte del nombre) y `categoria` (categoría exacta). Ignoran mayúsculas y se aplican juntos | 200 `{ productos: [...], categorias: [...] }` |
| `GET /productos/:id` | Público | 200 `{ producto: {...} }` |
| `POST /productos` | Admin. `multipart/form-data` con los cinco campos de texto y un archivo `imagen` obligatorio | 201 `{ producto: {...} }` |
| `PUT /productos/:id` | Admin. `multipart/form-data` con los campos que cambian; archivo `imagen` opcional. También acepta JSON para modificar campos de texto/números sin reemplazar foto | 200 `{ producto: {...} }` |
| `DELETE /productos/:id` | Admin | 200 `{ mensaje: "Producto eliminado." }` |
| `GET /uploads/<archivo>` | Público. Usa directamente la ruta `imagen` devuelta por la API en un `<img src>` | Archivo de imagen |

Por ejemplo, `/productos?buscar=SSD&categoria=Almacenamiento` devuelve los dos SSD del seed. `/productos?buscar=SSD&categoria=Accesorios` devuelve una lista vacía. La búsqueda trata caracteres como `[` y `.` de forma literal. `categorias` incluye todas las categorías del catálogo, aunque el filtro actual no tenga resultados, para poder cambiar de filtro. No hay paginación en esta práctica.

Todas las respuestas de error tienen la forma `{ "mensaje": "..." }`: 400 por campos, filtros, identificadores o archivos inválidos; 404 por un identificador válido sin producto; 401 por sesión ausente, inválida, vencida o revocada; 403 por rol sin permiso. Se mantiene `autenticar` seguido de `exigirRol('admin')`, antes de recibir archivos. El middleware de sesiones existente sigue verificando revocación en MongoDB.

Un producto se devuelve así (el mismo formato en listado, detalle, creación y edición):

```json
{
  "_id": "000000000000000000000003",
  "nombre": "SSD Samsung 850 PRO 512 GB",
  "descripcion": "Unidad de estado sólido SATA de 2.5 pulgadas para el sistema operativo, aplicaciones y archivos de tu PC.",
  "precio": 3900,
  "categoria": "Almacenamiento",
  "stock": 12,
  "imagen": "/uploads/seed-ssd-sata.jpg",
  "fechaCreacion": "2026-12-01T12:00:00.000Z"
}
```

Los campos de escritura son `nombre` (texto no vacío, hasta 120 caracteres), `descripcion` (hasta 5000), `precio` (número finito mayor que cero), `categoria` (texto no vacío, hasta 80) y `stock` (entero no negativo). Los cinco son obligatorios al crear. `imagen` se recibe como archivo. `_id` y `fechaCreacion` los gestiona el servidor y no se aceptan en el formulario. En JSON, precio y stock deben ser números; en multipart, se convierten desde los campos de texto. No se aceptan campos adicionales ni una URL de imagen enviada como texto.

### Fotos: opción A acordada

Se eligió **A**, con `multer`, para que las fotos viajen en el ZIP y funcionen sin internet. Es la única dependencia nueva del backend; añadir otras requiere consultar al profesor según la guía.

El archivo debe ir en el campo **`imagen`** de `multipart/form-data`. Se permite un JPEG, PNG o WebP de hasta **2 MiB**; se comprueban su tipo declarado y la firma del contenido. No se aceptan SVG ni otros tipos. Los archivos recibidos usan nombres UUID generados por el servidor y se guardan en **`backend/uploads/`**; MongoDB conserva la ruta `/uploads/<UUID>.<extension>`. Express sirve esa ruta con `X-Content-Type-Options: nosniff` y Vite redirige `/uploads` al backend.

Editar sin archivo conserva la foto. Si se reemplaza o elimina un producto, se elimina su archivo generado por la API; las fotos `seed-*` se conservan para poder repetir el seed y distribuir el ZIP. Una solicitud inválida no deja una foto guardada. Conserva `backend/uploads/` junto con la base de datos para no perder las fotos; un despliegue futuro necesitará disco persistente.

Las seis fotografías de prueba ya están incluidas en `backend/uploads/` y **`npm run seed` no requiere internet**. Se mantienen los originales sin modificaciones, salvo el nombre local. Sus fuentes y atribuciones son:

| Archivo | Autor y fuente | Licencia |
|---|---|---|
| `seed-procesador.jpg` | ITEagle Europe - Sebastiaan Broekhoven, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:AMD_Ryzen_5_1600_processor_with_Wraith_Spire_cooler_-_detail_view_of_processor.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `seed-memoria.jpg` | ITEagle Europe - Sebastiaan Broekhoven, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Crucial_Ballistix_Sport_8GB_DDR4-2400_UDIMM_BLS4G4D240FSA.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `seed-ssd-sata.jpg` | Leutrim.P, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Samsung_SSD_850_PRO_512GB.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `seed-ssd-nvme.jpg` | Daniel Aleksandersen, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Samsung_960_EVO_NVME_M.2_SSD_by_Daniel_Aleksandersen.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `seed-teclado.jpg` | Douglas Paul Perkins, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Small_keyboard.jpg) | Dominio público |
| `seed-mouse.jpg` | Alan Levine, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mouse,_No_Tail.jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

La foto del Samsung 960 EVO fue modificada por su autor para mostrar 500 GB; véase su [artículo original](https://www.ctrl.blog/entry/btrfs-vs-ext4-performance/).

### Datos para integrar el futuro panel y checkout

El panel no forma parte de este cambio. Puede consumir los cinco endpoints y el formato anterior; la ruta `imagen` sirve también para sus vistas previas. Para crear o editar con archivo desde el navegador:

```js
// formulario es el elemento <form> del futuro panel.
// Incluye input type="file" name="imagen"; obligatorio solo al crear.
const datos = new FormData(formulario)
const token = sessionStorage.getItem('token')
const respuesta = await fetch('/productos', {
  method: 'POST', // PUT /productos/:id para editar
  headers: { Authorization: 'Bearer ' + token },
  body: datos
})
const resultado = await respuesta.json()
if (!respuesta.ok) throw new Error(resultado.mensaje)
const producto = resultado.producto
```

No fijes `Content-Type` cuando envíes `FormData`: el navegador añade el separador multipart. En una edición sin reemplazo, omite el campo archivo si no se seleccionó uno. Para borrar, envía `DELETE /productos/:id` con el mismo encabezado `Authorization`. Para editar sin archivo mediante JSON, usa `Content-Type: application/json`, el token y los campos numéricos como números.

Carrito y pedidos quedan a cargo de su responsable: **no se implementa almacenamiento, eventos ni contrato de agregar al carrito**. Catálogo y detalle comparten el componente visual `Agregar`; el botón queda deshabilitado con un aviso de integración pendiente, y con stock cero indica **Agotado**. Queda pendiente conectar ambos botones al contrato que decida ese módulo y comprobar el flujo completo. Checkout deberá consultar el producto por `_id` y validar precio y stock contra MongoDB en el servidor al crear el pedido; el catálogo no reserva ni descuenta stock.

### Probar catálogo y detalle

1. Sigue la instalación local y `npm run seed` descritos arriba. Para MongoDB local puedes usar una base exclusiva como `mongodb://127.0.0.1:27017/ensamble_pc_pruebas`. Completa la conexión y `JWT_SECRET` en tu `.env`; no lo subas a Git.
2. Arranca backend y frontend con `npm run dev` en sus respectivas carpetas. En la raíz `/` verás el login. Inicia sesión para entrar al catálogo, o abre `/catalogo` directamente sin sesión. Debes ver un listado básico de seis productos con foto, nombre, precio RD$, categoría y stock, sin banner ni logo.
3. Escribe `SSD`, selecciona `Almacenamiento` y pulsa **Buscar**: aparecen dos resultados. Cambia a `Accesorios` y pulsa **Buscar**: aparece el estado vacío. Usa **Limpiar** para volver a los seis productos.
4. Pulsa el nombre o la fotografía de un producto: `/catalogo/<id>` muestra foto, descripción, precio y stock. Recarga esa dirección y `/catalogo` directamente; deben seguir funcionando. Entra en **Mi cuenta** y vuelve con **Catálogo**. El usuario cliente solo consulta productos; crear, editar y borrar requieren admin en la API. Las pantallas de administración corresponden a otro módulo.
5. Para probar agotados, usa la API con admin y cambia `stock` a `0`; al recargar el detalle, el botón debe indicar **Agotado**. El resto muestra el aviso de carrito pendiente. Vuelve a ejecutar el seed para restaurar los datos de prueba.
6. Con el catálogo abierto, detén el backend y pulsa **Buscar**: debe aparecer un error con **Reintentar**. Arráncalo otra vez y reintenta. Durante las peticiones se muestra el estado de carga.
7. Desde frontend ejecuta `npm run build`. Después, el backend sirve `frontend/dist` con el mismo origen para interfaz y API. Comprueba también las direcciones directas `/catalogo`, `/catalogo/<id>` y `/cuenta` desde el puerto del backend. `vite preview` no configura proxy de API: para verificar la compilación completa usa el backend.

La interfaz usa `/` como entrada al login, `/catalogo` para el listado y `/cuenta` para gestionar la sesión; `/productos` pertenece solo a la API. Después del login se abre `/catalogo`. Una sesión válida al entrar en `/` también lleva al catálogo; `/cuenta` conserva acceso al perfil y cierre de sesión. Las vistas React están dentro de `frontend/vistas/` para que Vite no confunda las URLs de interfaz con módulos JSX de igual nombre. Los estilos de cuenta están acotados a `.cuenta`.
