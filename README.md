# Ensamble PC

Proyecto académico en monorepo. Tienda de componentes y accesorios de PC con precios en pesos dominicanos (RD$), frontend en React con Vite y backend MVC con Express y MongoDB.

## Estado actual

**Listo para la entrega.** Todas las áreas del proyecto están completas dentro del alcance académico descrito en este README, sin pendientes de implementación ni de documentación.

| Área | Disponible | Estado |
|---|---|---|
| Autenticación y usuarios | Registro, login con JWT, contraseñas con bcrypt, roles, consulta de sesión, perfil, cierre con revocación y permisos administrativos integrados | Listo para la entrega |
| Productos y catálogo | API CRUD con fotos, catálogo público, búsqueda, categorías y gestión administrativa de productos | Listo para la entrega |
| Carrito y pedidos | Carrito en localStorage, checkout, cálculo de precios, descuento de stock e historial propio | Listo para la entrega |
| Administración | Panel de pedidos, indicadores, estados pendiente/enviado/entregado, acceso según rol y CRUD de productos con imágenes | Listo para la entrega |
| Documentación y datos de prueba | README, plantillas de entorno, cuentas y seis productos de prueba con fotos locales; limpieza de pedidos en el seed y pruebas de integración | Listo para la entrega |

La raíz `/` abre `/catalogo` sin iniciar sesión. Los endpoints `GET /productos` y `GET /productos/:id` son públicos; crear, editar y eliminar productos requiere una sesión de administrador. El carrito funciona sin sesión, y finalizar la compra y consultar **Mis pedidos** requiere una cuenta de cliente. El panel de pedidos está disponible en `/panel-admin` para administradores.

El único backend está en `backend/`: ejecuta sus comandos desde esa carpeta. Las dependencias se instalan con `npm install` en `backend/` y `frontend/`; no se incluyen carpetas ni archivos comprimidos de `node_modules`.

## Arquitectura y carpetas

### Mapa del proyecto

```text
Ensamble PC/
├── README.md                       Guía para entender, ejecutar y probar el proyecto
├── .gitignore                      Archivos y carpetas que Git debe ignorar
│
├── frontend/                       Interfaz en React
│   ├── index.html                  Página que carga la aplicación
│   ├── app.jsx                     Navegación entre catálogo, detalle, cuenta, carrito e historial
│   ├── vistas/cuenta.jsx           Registro, inicio de sesión y perfil
│   ├── vistas/catalogo.jsx         Catálogo público y detalle de producto
│   ├── vistas/verCarrito.jsx       Cantidades, sincronización y finalización de compra
│   ├── vistas/historial.jsx        Historial exclusivo del cliente
│   ├── vistas/admin.jsx            Panel administrativo de pedidos
│   ├── vistas/admin.css            Estilos del panel administrativo
│   ├── almacenCarrito.js           Carrito persistente y avisos entre pestañas
│   ├── autenticacion.js            Token, peticiones protegidas y redirección al login
│   ├── test/                       Pruebas de sesión y de los eventos de las vistas
│   ├── formato.js                  Formato de precios y fechas
│   ├── estilosCarrito.css          Estilos del carrito y del historial
│   ├── componentes/Icono.jsx       Iconos SVG compartidos por navegación y cuenta
│   ├── public/isotipo.svg          Icono de marca y favicon
│   ├── app.css                     Estilos del catálogo y navegación
│   ├── cuenta.css                  Estilos de login, registro y perfil
│   ├── vite.config.js              Conexión con la API durante el desarrollo
│   ├── .env.example                Plantilla del puerto del frontend
│   └── .env                        Configuración local; no se distribuye
│
├── backend/                        API en Express
│   ├── app.js                      Arranque del servidor y conexión a MongoDB
│   ├── routes/auth.js              Rutas de registro, acceso y sesión
│   ├── routes/admin.js             Rutas administrativas de pedidos
│   ├── controllers/admin.js       Listado y actualización de estados
│   ├── controllers/auth.js         Registro y validación de credenciales
│   ├── models/Usuario.js           Datos de la cuenta en MongoDB
│   ├── models/Sesion.js            Sesiones, revocación y vencimiento
│   ├── middlewares/auth.js         Verificación de sesión y permisos
│   ├── models/Producto.js          Datos y validación de productos
│   ├── models/Pedido.js            Productos comprados, total, estado y cliente
│   ├── controllers/gestionPedidos.js Creación, stock e historial de pedidos
│   ├── routes/rutasPedidos.js      API de pedidos protegida por sesión y rol
│   ├── controllers/productos.js    CRUD, búsqueda y categorías
│   ├── routes/productos.js         API pública y escrituras administrativas
│   ├── middlewares/imagen.js       Recepción y validación de fotos con multer
│   ├── uploads/                    Fotos locales incluidas en el ZIP
│   ├── seed.js                     Cuentas y seis productos de prueba
│   ├── test/integracion.test.js    Pruebas HTTP con persistencia simulada
│   ├── .env.example                Plantilla de conexión, puerto y ajustes de sesión
│   └── .env                        Configuración local; no se distribuye
│
└── .github/
    └── PULL_REQUEST_TEMPLATE.md    Plantilla para los pull requests
```

## Reparto

| Módulo | Integrante | Alcance |
|---|---|---|
| Autenticación y usuarios | Asignado a Franklin Junior Peguero Perez 2025-2010| Registro, login, JWT, roles y pantallas de cuenta |
| Productos y catálogo | Asignado a Alexa Greilenny Bello Guzman 2025-1976 | CRUD, fotos, búsqueda, categorías, catálogo y detalle |
| Carrito y pedidos | Josue Terrero Fuertes 20252269 | Carrito en localStorage, checkout con sesión, stock, total e historial |
| Administración y documentación | Francisco Javier Torres Santos 2023-0935 | Panel, cambios de estado, integración del seed, README e informe |

Cada integrante debe tener commits propios durante el desarrollo, como exige la rúbrica.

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
3. Las plantillas `.env.example` contienen las variables sin valores, como exige la consigna. Completa `backend/.env` antes de arrancar y guarda tus cambios; no incluyas los `.env` reales en Git ni en el ZIP.

   | Variable | Qué va en este campo |
   |---|---|
   | `MONGODB_URI` | La dirección de conexión de la base de datos MongoDB que elegiste para las pruebas. Debe incluir el nombre de esa base. |
   | `PORT` | Puerto disponible del backend, entre 1 y 65535; por ejemplo, `3000`. Si queda vacío, el backend usa `3000`. Vite lee esta misma variable para dirigir las peticiones a la API. |
   | `JWT_SECRET` | Una clave secreta, larga y aleatoria que el servidor usa para firmar y verificar los tokens de sesión. |
   | `ALLOW_SEED_RESET` | Déjala vacía para el uso normal. Usa `true` solo durante el seed en una base exclusiva de pruebas; autoriza eliminar y reemplazar datos. |
   | `JWT_EXPIRES_IN` | Duración de una sesión, por ejemplo `30m` o `2h`. Si queda vacía, el backend usa `2h`. |

4. En el Explorador de archivos de Windows, entra en la carpeta `backend`. Haz clic en la barra de direcciones, escribe `cmd` y pulsa **Enter**. En la ventana que se abre, escribe `npm install`, pulsa **Enter** y espera a que termine.
5. Comprueba que la base de datos indicada en `.env` sea exclusiva para la práctica. El siguiente paso elimina sus pedidos y sesiones y reemplaza sus usuarios y productos. En la misma ventana de CMD, ejecuta `set "ALLOW_SEED_RESET=true"`, luego `npm run seed` y finalmente `set "ALLOW_SEED_RESET="` para retirar la autorización. El seed rechaza `NODE_ENV=production`. Cuando veas **Pedidos de prueba eliminados**, **Cuentas de prueba creadas** y **Seis productos de prueba creados con fotos locales**, estarán listos los datos. Repetirlo conserva seis productos sin duplicados; sus identificadores son estables. Los pedidos se eliminan antes de reemplazar las cuentas y los productos para evitar referencias a datos anteriores.
6. En la carpeta `frontend`, copia `.env.example` como `.env` si aún no tienes ese archivo. Completa `FRONTEND_PORT` con un puerto disponible entre 1 y 65535, distinto al del backend; por ejemplo, `5173`. No lo dejes vacío: Vite lo rechaza. Con esos ejemplos abrirás `http://localhost:5173` durante el desarrollo y la API estará en `http://localhost:3000`. Si cambias `PORT` o `FRONTEND_PORT`, reinicia Vite y el backend para aplicar la configuración; Vite no cambia automáticamente a otro puerto si el elegido está ocupado.
7. En el Explorador, entra en la carpeta `frontend`. Abre otra ventana escribiendo `cmd` en la barra de direcciones y pulsando **Enter**. Ejecuta `npm install` en esa ventana y deja las dos abiertas.

### Abrir la tienda y probar el acceso

1. En la ventana de `backend`, escribe `npm run dev` y pulsa **Enter**. Espera a que aparezca **Tienda disponible en** seguido de la dirección del servidor.
2. En la ventana de `frontend`, escribe `npm run dev` y pulsa **Enter**. Abre en tu navegador la dirección que aparece junto a **Local**. Mantén las dos ventanas abiertas mientras pruebas la tienda.
3. La tienda abre directamente el catálogo público en `/catalogo`, sin pedir iniciar sesión. Para probar el acceso, entra a **Mi cuenta**, introduce el correo y la contraseña del cliente de la tabla y pulsa **Iniciar sesión**: volverás al catálogo. Entra de nuevo a **Mi cuenta** para ver tu nombre o cerrar sesión y probar la cuenta de administrador.


| Rol de prueba | Correo | Contraseña de prueba |
|---|---|---|
| admin | admin@tienda.test | AdminDemo123 |
| cliente | cliente@tienda.test | ClienteDemo123 |

La próxima vez, abre una ventana de comandos en cada carpeta como se explicó arriba y repite solo los pasos de **Abrir la tienda y probar el acceso**.

### Probar registro, login y perfil

1. Sin sesión, abre **Mi cuenta** y pulsa **Crear cuenta**. Introduce tu nombre, un correo que no esté registrado y una contraseña de al menos 8 caracteres y hasta 72 bytes. El botón del ojo permite mostrar u ocultar la contraseña.
2. Envía el formulario. Debe aparecer **Cuenta creada. Inicia sesión con tu correo.** y volver al formulario de login; el registro crea un cliente y no inicia sesión automáticamente.
3. Inicia sesión con ese mismo correo y contraseña. Debe abrirse `/catalogo` directamente, sin mostrar primero el perfil.
4. Entra de nuevo a **Mi cuenta**: debe mostrar tu nombre completo, correo y rol **Cliente**. Recarga esa dirección para comprobar que la sesión se recupera desde el backend.
5. Pulsa **Cerrar sesión**. Debe volver el formulario de acceso. Recarga **Mi cuenta** para comprobar que el perfil ya no aparece; el catálogo debe seguir disponible sin sesión.
6. Comprueba los errores: un correo duplicado se rechaza en el registro y una contraseña incorrecta muestra **Correo o contraseña incorrectos.** en el login. Los campos obligatorios y el formato del correo se validan en el formulario; el backend también valida los datos.

Para comprobar los roles, repite el acceso con las cuentas de prueba. El perfil debe mostrar **Administrador** para el admin y **Cliente** para el cliente. El administrador ve el botón **Panel administrativo**; el cliente no lo ve y recibe acceso restringido al visitar `/panel-admin`. Los permisos de escritura de productos se aplican en la API.

## Rutas y endpoints de la API

Para probar un endpoint, añade la ruta a la dirección que muestra el backend al arrancar.

| Método y ruta | Entrada | Respuesta |
|---|---|---|
| `POST /auth/registro` | JSON con nombre, email y password | 201 con usuario de rol cliente. 400 por datos inválidos y 409 por correo duplicado |
| `POST /auth/login` | JSON con email y password | 200 con token y usuario. 401 por credenciales incorrectas |
| `GET /auth/sesion` | Encabezado `Authorization: Bearer <token>` con el token recibido al iniciar sesión | 200 con usuario. 401 por sesión inválida o vencida |
| `POST /auth/logout` | Encabezado `Authorization: Bearer <token>` con el token de la sesión actual | 204 al revocar la sesión actual. 401 si ya terminó o el token es inválido |

Los datos del usuario devueltos por la API contienen `id`, `nombre`, `email` y `rol`; nunca incluyen la contraseña ni su hash. Consultar el perfil mediante `GET /auth/sesion` exige un token válido. Los errores incluyen `mensaje`. El navegador guarda el token en `sessionStorage`, bajo la clave `token`, como almacenamiento por pestaña. Al cerrar sesión, el backend revoca la sesión actual y el navegador elimina esa clave. Las sesiones de otros dispositivos siguen activas.

Cada login crea un documento en la colección `sesiones`, con el usuario, las fechas de creación y vencimiento y la fecha de revocación. El JWT contiene el identificador del usuario en `sub` y el de la sesión en `jti`. Las rutas protegidas comprueban la firma, el vencimiento y el estado de la sesión en MongoDB. Un índice TTL elimina las sesiones vencidas en segundo plano.

Los tokens emitidos antes de incorporar esta colección requieren iniciar sesión nuevamente.

En rutas protegidas, monta autenticar antes del controlador. Para las rutas administrativas, añade exigirRol('admin') después de autenticar. Las rutas de pedidos ya usan exigirRol('cliente') y toman el identificador de req.usuario._id. El middleware responde 403 cuando el rol carece de permiso.

### Acceso protegido y sesión vencida

`/mis-pedidos` y `/panel-admin` requieren una sesión. Al entrar sin token se ejecuta `window.location.replace('/cuenta')`, sin enviar peticiones protegidas. El carrito y el catálogo siguen disponibles sin sesión; **Finalizar compra** comprueba el token antes de enviar el pedido y redirige al login si falta.

`frontend/autenticacion.js` centraliza este comportamiento con `obtenerTokenProtegido`, `manejarRespuestaProtegida` y `peticionProtegida`. Cada petición protegida vuelve a leer el token, incluso al cargar pedidos anteriores, verificar la sesión del panel, consultar pedidos administrativos, cambiar estados y crear, editar o eliminar productos.

| Resultado de una operación protegida | Comportamiento de la interfaz |
|---|---|
| Falta el token | Redirige a `/cuenta` y no envía la petición |
| 401: token inválido, vencido o revocado | Elimina únicamente `sessionStorage.token` y redirige a `/cuenta`, incluso si la respuesta no tiene JSON |
| 403: rol sin permisos | Muestra **Acceso denegado** y conserva el token |
| Error de conexión o del servidor (5xx) | Muestra el error y conserva el token |

La redirección usa `location.replace` para reemplazar la entrada actual del historial: **Atrás** no debe volver inmediatamente a la pantalla protegida que acaba de redirigir. La operación se detiene al redirigir, sin mostrar éxito ni borrar el carrito de `localStorage`. Después de iniciar sesión, vuelve al carrito para completar la compra; solo una compra confirmada lo vacía.

Este manejo se aplica únicamente a las peticiones protegidas de pedidos y administración. Las consultas públicas de productos mantienen su manejo de errores. El 401 de `POST /auth/login` por credenciales incorrectas sigue mostrando **Correo o contraseña incorrectos.** en el formulario. `/cuenta` conserva su propio flujo de recuperación de sesión y cierre de sesión, ya que es la pantalla de acceso.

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

Editar sin archivo conserva la foto. Si se reemplaza o elimina un producto, su archivo generado por la API solo se borra cuando ningún pedido ni producto utiliza esa ruta. Los pedidos anteriores conservan así la foto original de la compra. Si no se pueden consultar esas referencias, se conserva el archivo y se registra el problema en el servidor. Las fotos `seed-*` se conservan para poder repetir el seed y distribuir el ZIP. Si falla el guardado de un producto, se intenta eliminar la foto nueva sin referencias. Conserva `backend/uploads/` junto con la base de datos para no perder las fotos; un despliegue futuro necesitará disco persistente.

Las pruebas de `backend/test/fotos-historial.test.js` verifican mediante HTTP y archivos reales el reemplazo y la eliminación con y sin pedidos, la conservación de imágenes compartidas y el manejo de fallos de consulta o guardado. La persistencia se simula; estas pruebas no modifican la base de datos configurada. La corrección previene nuevos borrados: no recupera fotos que ya se hayan eliminado.

Las seis fotografías de prueba ya están incluidas en `backend/uploads/`; **`npm run seed` no descarga imágenes**. El seed necesita acceso a la base de datos configurada: si usas MongoDB Atlas, requiere conexión a internet. Se mantienen los originales sin modificaciones, salvo el nombre local. Sus fuentes y atribuciones son:

| Archivo | Autor y fuente | Licencia |
|---|---|---|
| `seed-procesador.jpg` | ITEagle Europe - Sebastiaan Broekhoven, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:AMD_Ryzen_5_1600_processor_with_Wraith_Spire_cooler_-_detail_view_of_processor.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `seed-memoria.jpg` | ITEagle Europe - Sebastiaan Broekhoven, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Crucial_Ballistix_Sport_8GB_DDR4-2400_UDIMM_BLS4G4D240FSA.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `seed-ssd-sata.jpg` | Leutrim.P, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Samsung_SSD_850_PRO_512GB.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `seed-ssd-nvme.jpg` | Daniel Aleksandersen, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Samsung_960_EVO_NVME_M.2_SSD_by_Daniel_Aleksandersen.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `seed-teclado.jpg` | Douglas Paul Perkins, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Small_keyboard.jpg) | Dominio público |
| `seed-mouse.jpg` | Alan Levine, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mouse,_No_Tail.jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

### Integración de la interfaz administrativa de productos

La interfaz administrativa de productos y el panel de pedidos están disponibles en `/panel-admin`. La interfaz permite crear, editar y eliminar productos con imágenes. Para crear o editar con archivo desde el navegador:

```js
import { peticionProtegida } from './autenticacion.js'

async function guardarProducto(formulario) {
  // formulario es el elemento <form> del actual panel.
  // Incluye input type="file" name="imagen"; obligatorio solo al crear.
  const datos = new FormData(formulario)
  const respuesta = await peticionProtegida('/productos', {
    method: 'POST', // PUT /productos/:id para editar
    body: datos
  })
  if (!respuesta) return // La sesión requiere volver al login; no continúes ni muestres éxito.
  const resultado = await respuesta.json()
  if (!respuesta.ok) throw new Error(resultado.mensaje)
  return resultado.producto
}
```

No fijes `Content-Type` cuando envíes `FormData`: el navegador añade el separador multipart. En una edición sin reemplazo, omite el campo archivo si no se seleccionó uno. Para borrar, envía `DELETE /productos/:id` con el mismo encabezado `Authorization`. Para editar sin archivo mediante JSON, usa `Content-Type: application/json`, el token y los campos numéricos como números.

Catálogo y detalle comparten el componente `Agregar`, conectado a `agregarAlCarrito` de `frontend/almacenCarrito.js`. El carrito se guarda bajo la clave `carrito` de localStorage y se sincroniza entre pestañas. Los botones respetan el stock y el máximo de 99 unidades por producto; con stock cero indican **Agotado**. Agregar al carrito no reserva existencias: el backend valida el precio y descuenta el stock al crear el pedido.

### Probar catálogo y detalle

1. Sigue la instalación local y `npm run seed` descritos arriba. Para MongoDB local puedes usar una base exclusiva como `mongodb://127.0.0.1:27017/ensamble_pc_pruebas`. Completa la conexión y `JWT_SECRET` en tu `.env`; no lo subas a Git.
2. Arranca backend y frontend con `npm run dev` en sus respectivas carpetas. Abre la raíz `/`: la URL debe pasar a `/catalogo` y mostrar los seis productos sin pedir iniciar sesión. También puedes abrir `/catalogo` directamente. Debes ver la cabecera con la marca, los enlaces **Catálogo**, **Mis pedidos**, **Carrito** y **Mi cuenta**, y tarjetas con foto, nombre, precio RD$, categoría y stock. En una pantalla de PC amplia se muestran hasta cuatro productos por fila; la cuadrícula se adapta al espacio disponible.
3. Escribe `SSD`, selecciona `Almacenamiento` y pulsa **Buscar**: aparecen dos resultados. Cambia a `Accesorios` y pulsa **Buscar**: aparece el estado vacío. Usa **Limpiar** para volver a los seis productos.
4. Pulsa el nombre o la fotografía de un producto: `/catalogo/<id>` muestra foto, descripción, precio y stock. Recarga esa dirección y `/catalogo` directamente; deben seguir funcionando. Entra en **Mi cuenta** y vuelve con **Catálogo**. El usuario cliente solo consulta productos; crear, editar y borrar requieren admin en la API. Las pantallas de administración corresponden a otro módulo.
5. Para probar agotados, usa la API con admin y cambia `stock` a `0`; al recargar el detalle, el botón debe indicar **Agotado**. Los productos con existencias permiten agregar al carrito hasta alcanzar el stock o el límite de 99 unidades. Vuelve a ejecutar el seed para restaurar los datos de prueba.
6. Con el catálogo abierto, detén el backend, cambia el texto de búsqueda por uno diferente y pulsa **Buscar**, o recarga la página: debe aparecer un error con **Reintentar**. Pulsar **Buscar** con los mismos filtros no genera otra consulta. Arranca el backend de nuevo y pulsa **Reintentar**. Durante las peticiones se muestra el estado de carga.
7. Desde frontend ejecuta `npm run build`. Después, el backend sirve `frontend/dist` con el mismo origen para interfaz y API. Comprueba también las direcciones directas `/catalogo`, `/catalogo/<id>`, `/cuenta`, `/carrito` y `/mis-pedidos` desde el puerto del backend. `vite preview` no configura proxy de API: para verificar la compilación completa usa el backend.

La interfaz usa `/` como entrada al catálogo público, `/catalogo` para el listado, `/catalogo/<id>` para el detalle y `/cuenta` para registro, login, perfil y cierre de sesión. La entrada desde `/` cambia la URL sin recargar ni añadir un paso al historial y conserva los parámetros de búsqueda y el ancla. Después del login también se abre `/catalogo`; el perfil se consulta desde **Mi cuenta**. `/productos` pertenece solo a la API. Las vistas React están en `frontend/vistas/`, separadas de las URLs de navegación, y los iconos compartidos en `frontend/componentes/`. `app.css` define los estilos generales, del catálogo y de la cabecera; `cuenta.css` define los formularios y el perfil, con clases `.cuenta`, `.cuenta-*`, `.pagina-perfil` y `.perfil-*`.

## Carrito y pedidos

La interfaz usa `/carrito` para editar cantidades y finalizar la compra y `/mis-pedidos` para consultar el historial. `/pedidos` pertenece exclusivamente a la API. Vite reenvía las solicitudes de esa API al backend durante el desarrollo.

`/mis-pedidos` aplica las reglas de [acceso protegido y sesión vencida](#acceso-protegido-y-sesión-vencida) tanto al cargar la primera página como al pulsar **Ver pedidos anteriores**. Finalizar una compra aplica las mismas reglas y conserva el carrito al redirigir al login.

| Método y ruta | Entrada | Respuesta |
|---|---|---|
| `POST /pedidos` | Token de cliente y JSON `{ "items": [{ "producto": "<id>", "cantidad": 2 }] }` | 201 con `pedido`; 400 por datos inválidos, productos inexistentes o stock insuficiente |
| `GET /pedidos/mis-pedidos` | Token de cliente; opcionales `pagina` y `limite` (20 por defecto, máximo 100) | 200 con `pedidos`, `pagina`, `limite`, `total` y `paginas`; solo pedidos de esa cuenta, del más reciente al más antiguo |
| `GET /pedidos/:id` | Token de cliente e identificador del pedido | 200 con `pedido`; 400 por identificador inválido; 404 por pedido inexistente o ajeno |

Todas las rutas requieren `Authorization: Bearer <token>`: sin sesión válida devuelven 401. Crear pedidos y consultar `/pedidos/mis-pedidos` requiere una cuenta cliente; una cuenta admin recibe 403 en esas dos operaciones. El administrador puede consultar `/pedidos`, `/admin/pedidos` y el detalle `GET /pedidos/:id` de cualquier cliente; un cliente solo puede consultar sus propios pedidos. El servidor acepta hasta 50 entradas, agrupa identificadores repetidos y permite hasta 99 unidades por producto. Ignora precios, totales e identificadores de usuario enviados por el navegador: consulta los productos y toma el cliente de la sesión. El pedido conserva nombre, imagen, precio y subtotal de cada línea, total, fecha y estado inicial `pendiente`.

El servidor intenta crear el pedido y descontar el stock en una transacción de MongoDB mediante `withTransaction`. En un replica set o mongos, ambas operaciones se confirman juntas o se revierten si fallan. Si MongoDB informa que no admite transacciones (por ejemplo, una instalación local sin replica set), el proceso pasa a reservas atómicas por producto con la condición `stock >= cantidad`, que impide valores negativos. En esa alternativa, si falla una reserva posterior o la creación del pedido, intenta devolver cada reserva hasta cinco veces. Esa compensación no es una transacción entre documentos: una interrupción del proceso o un fallo persistente al devolver stock puede requerir conciliación; el servidor registra las reservas pendientes como **STOCK SIN DEVOLVER**.

### Probar el flujo de compra

1. Sin sesión, agrega productos desde las tarjetas y el detalle. Comprueba el contador, recarga y abre **Carrito**: conserva las cantidades. Prueba sumar, restar, quitar y vaciar; no debe permitir superar las existencias.
2. Pulsa **Finalizar compra** sin sesión: debe redirigir automáticamente a `/cuenta` y conservar el carrito. Accede con el cliente de prueba, vuelve al carrito y finaliza. Debe vaciarse el carrito y abrir **Mis pedidos** con cantidades, total en RD$ y estado **Pendiente**. El stock del catálogo debe disminuir.
3. Registra otro cliente: su historial debe estar vacío y consultar el identificador del pedido anterior mediante la API debe devolver 404. Una cuenta admin recibe 403 al crear pedidos o consultar el historial de cliente; sí puede listar todos los pedidos y consultar sus detalles desde las rutas administrativas.
4. Prueba cambiar precio o stock con la API administrativa y vuelve a abrir el carrito: informa los ajustes. Si otro cliente agota un producto después de la verificación, finalizar devuelve 400 y actualiza el carrito.
5. En una base exclusiva de pruebas, repite `npm run seed` desde `backend/`: elimina los pedidos anteriores y restaura las cuentas y los seis productos.

## Administración y estados de pedidos

`/panel-admin` reúne el listado de pedidos, sus indicadores y la gestión de productos. Verifica la sesión y el rol antes de cargar los datos; la API también exige `autenticar` seguido de `exigirRol('admin')`. Una sesión ausente, inválida, vencida o revocada recibe 401 y una cuenta cliente recibe 403 en las rutas administrativas.

| Método y ruta | Entrada y alcance | Respuesta correcta |
|---|---|---|
| `GET /admin/pedidos` | Admin. Listado usado por el panel, sin paginación; ordenado por fecha descendente e incluye nombre y correo del cliente | 200 `{ pedidos: [...] }` |
| `PATCH /admin/pedidos/:id` | Admin. JSON `{ "estado": "enviado" }`; cambio usado por el selector del panel | 200 `{ mensaje: "Estado actualizado correctamente.", pedido: {...} }`, con nombre y correo del cliente |
| `GET /pedidos` | Admin. Opcionales `pagina`, `limite` y `estado`; mismos límites de paginación que el historial y filtro por uno de los tres estados | 200 `{ pedidos: [...], pagina, limite, total, paginas }`, con nombre y correo del cliente |
| `PUT /pedidos/:id/estado` | Admin. JSON que contenga únicamente `estado`, por ejemplo `{ "estado": "entregado" }` | 200 `{ pedido: {...} }` |

Los dos endpoints de cambio de estado actualizan el mismo pedido y validan los estados definidos en `Pedido.ESTADOS`: **`pendiente`, `enviado` y `entregado`**. Un estado ausente, `cancelado` o cualquier otro valor inválido devuelve 400 antes de actualizar. Un identificador inválido devuelve 400 y uno válido sin pedido devuelve 404. El listado paginado también devuelve 400 si el filtro `estado` o la paginación son inválidos. Los errores usan `{ "mensaje": "..." }`.

No hay restricciones de transición entre los tres estados: el administrador puede elegir cualquiera. Cambiar el estado no modifica el stock ni los importes. El indicador de importe del panel suma el total de todos los pedidos. Al recargar **Mis pedidos**, el cliente ve el estado guardado por cualquiera de las dos rutas; el historial no se actualiza en tiempo real. No se implementa cancelación ni devolución de stock por cambio de estado.

### Comprobar el cambio desde el panel con MongoDB

1. Conecta el backend a una base de pruebas y arranca ambos servicios. Con el cliente de prueba, completa una compra y anota el identificador del pedido en **Mis pedidos**.
2. Cierra sesión y entra con el administrador. Abre `/panel-admin`: el selector debe ofrecer solo `pendiente`, `enviado` y `entregado`. Elige `enviado` y comprueba el mensaje **Estado actualizado correctamente.**.
3. En MongoDB Compass, abre la colección `pedidos` y filtra por `{ "_id": ObjectId("<id del pedido>") }`. Confirma que `estado` sea `enviado`. Recarga el panel para comprobar la persistencia.
4. Vuelve a la cuenta del cliente y recarga **Mis pedidos**: debe mostrar **Enviado**. Repite para `entregado` y `pendiente`, verificando el mismo pedido y que sus importes no cambien.
5. Con un token de administrador, envía `PATCH /admin/pedidos/<id>` con `{ "estado": "cancelado" }`, `{ "estado": "inventado" }` y `{}`. Cada petición debe devolver 400; confirma en MongoDB y en el historial que el estado anterior se conserva.

### Pruebas automatizadas

Desde `frontend/`, ejecuta `npm test` y `npm run build`; después, desde `backend/`, ejecuta `npm test`.

Las pruebas del frontend comprueban el módulo de autenticación y ejecutan los efectos y eventos reales de las vistas con hooks, almacenamiento y respuestas de red simulados, sin dependencias nuevas. No son pruebas del DOM ni del historial real del navegador. Las pruebas HTTP del backend usan JWT y middleware reales con persistencia simulada; no se conectan a MongoDB ni modifican la base configurada. Comprueban las rutas de producción, fotos, permisos, tokens inválidos/vencidos/revocados, cálculo del pedido, paginación del historial, devolución de stock y limpieza del seed. También verifican que el panel pueda guardar los tres estados válidos y que los inválidos, ausentes o sin cuerpo devuelvan 400 antes de llamar a la actualización. La prueba de rutas de producción necesita que exista `frontend/dist`.

### Escenarios de autenticación comprobados

| Escenario | Comprobación automatizada |
|---|---|
| Abrir Mis pedidos o el panel sin token | Se llama a `replace('/cuenta')` sin consultar la API |
| Token inválido, vencido o revocado | La API responde 401; la vista elimina el token y solicita la redirección |
| Sesión perdida antes de cargar más pedidos o guardar cambios administrativos | Detiene la operación, redirige y no muestra éxito |
| Entrar al panel con cuenta cliente o recibir 403 en una operación | Muestra acceso denegado, sin borrar el token |
| Backend inaccesible o respuesta 500 | Muestra un mensaje; conserva sesión, carrito y datos del formulario |
| Finalizar compra sin token o con respuesta 401 | Redirige y conserva el carrito; sin token no envía el pedido |
| Credenciales incorrectas en login | Conserva el mensaje en el formulario, sin redirigir |
| Respuesta 401 de una consulta pública de productos | Conserva el token, sin aplicar la redirección protegida |

Verificación del 10 de diciembre de 2026: **65 pruebas del frontend y 35 del backend aprobadas**, además de `npm run build`. Las siete pruebas nuevas del backend cubren la conservación de fotos del historial. En la verificación de autenticación se comprobó en navegador la entrada sin token a `/mis-pedidos` y `/panel-admin`: ambas redirigen a `/cuenta`; **Atrás** vuelve al catálogo sin reabrir la pantalla protegida.

En la verificación de administración se usó un pedido temporal de la cuenta cliente de prueba en MongoDB, sin descontar existencias ni ejecutar el seed. Desde el selector real del panel se guardaron `enviado`, `entregado` y `pendiente`; para cada cambio se comprobó el estado y el importe tanto en MongoDB como en `GET /pedidos/mis-pedidos`. La vista del cliente mostró el estado final **Pendiente**. Las peticiones reales con `cancelado`, un estado desconocido y un estado ausente devolvieron 400 y conservaron el pedido. Al terminar se eliminó únicamente el pedido temporal y se cerraron las sesiones de verificación.

Para repetir los demás escenarios manualmente con la API y una base de pruebas, usa un token vencido o revoca la sesión desde otra pestaña antes de cargar pedidos anteriores, cambiar un estado o crear/editar/eliminar un producto. Repite con una cuenta cliente en el panel y con el backend detenido. Comprueba también el carrito tras el login y el mensaje de credenciales incorrectas. Esos escenarios de error están cubiertos por las pruebas automatizadas; no se han ejecutado manualmente contra MongoDB en esta verificación.
