# Pastelería Mil Sabores - Proyecto Fullstack (`pasteleriaMS-react`)

Aplicación web e-commerce fullstack desarrollada para la asignatura **DSY1104 Desarrollo Full Stack II** (Duoc UC).  
Permite explorar el catálogo de productos de Pastelería Mil Sabores, registrarse e iniciar sesión con autenticación **JWT**, gestionar carrito y compras con cálculo de descuentos en el servidor, consultar historial de pedidos y administrar usuarios, productos y pedidos desde un panel exclusivo para administradores.

---

## Despliegue y Uso en Producción (AWS Academy)

### Enlaces de acceso

> **Nota sobre la IP dinámica (AWS Academy):** Cada vez que se reinicia el laboratorio de AWS Academy o la instancia EC2, Amazon asigna una nueva dirección IPv4 pública. Para acceder, reemplaza `(ipv4 pública dinámica)` por la IPv4 pública actual de la instancia EC2.  
> El frontend está compilado con ruta relativa (`VITE_API_URL=/api`), por lo que **no requiere recompilarse** cuando cambia la IP.

| Recurso | URL de acceso | Descripción |
|---|---|---|
| **Página Web (Frontend)** | `http://(ipv4 pública dinámica)/` | Aplicación React servida por Nginx en el puerto `80`. |
| **Swagger UI (Documentación API)** | `http://(ipv4 pública dinámica)/doc/swagger-ui.html` | Interfaz interactiva OpenAPI para explorar y probar los endpoints. |
| **OpenAPI Spec (JSON)** | `http://(ipv4 pública dinámica)/v3/api-docs` | Especificación OpenAPI 3 en formato JSON. |
| **Base API REST** | `http://(ipv4 pública dinámica)/api` | Punto de entrada a todos los endpoints del backend (vía proxy reverso). |

---

### Uso de la aplicación web

Una vez abierta la página en `http://(ipv4 pública dinámica)/`, están disponibles las siguientes secciones:

| Ruta | Acceso | Funcionalidad |
|---|---|---|
| `/` | Público | Página de inicio y destacados de la pastelería. |
| `/productos` | Público | Catálogo completo con filtrado por categorías desde MySQL. |
| `/producto/:id` | Público | Ficha de detalle de un producto (precio, descripción y mensaje personalizado). |
| `/blog`, `/nosotros`, `/contacto` | Público | Contenido informativo, artículos del blog y formulario de contacto. |
| `/registro` y `/login` | Público | Creación de cuentas de cliente e inicio de sesión mediante JWT. |
| `/pago` | Autenticado | Confirmación de compra con envío y cálculo automático de descuentos en el backend (`>= 50` años: 50% de descuento; código `FELICES50`: 10%). |
| `/perfil` | Autenticado | Datos del usuario autenticado e historial de sus pedidos con detalles. |
| `/admin` | Solo `ADMIN` | Panel CRUD completo para gestionar pedidos, usuarios y productos. |

---

### Uso de Swagger UI y Autenticación JWT

La API utiliza autenticación **stateless con JWT (Bearer Token)** con una vigencia de **15 minutos** y roles `CLIENTE` y `ADMIN`:

1. Abre Swagger UI en `http://(ipv4 pública dinámica)/doc/swagger-ui.html`.
2. Despliega el endpoint `POST /api/auth/login`, haz clic en **Try it out** y envía tus credenciales:
   ```json
   {
     "correo": "tu_correo@ejemplo.cl",
     "password": "tu_password"
   }
   ```
3. Copia el valor del campo `token` retornado en la respuesta `200 OK`.
4. Haz clic en el botón **Authorize** (arriba a la derecha en Swagger), pega el token en `bearerAuth` y confirma. A partir de ese momento todas las peticiones incluirán automáticamente el encabezado `Authorization: Bearer <token>`.

---

### Detalles del despliegue en AWS

La aplicación corre en una instancia **AWS EC2 (Ubuntu)** conectada a una base de datos **MySQL en AWS RDS**:

- **Nginx (puerto `80`):** Punto único de entrada público.
  - Sirve el build estático de React desde `/var/www/pms-react/` con `try_files $uri $uri/ /index.html;` para soportar recargas (`F5`) en rutas SPA.
  - Actúa como **proxy reverso** redirigiendo `/api/`, `/doc/`, `/swagger-ui/` y `/v3/api-docs` hacia `http://127.0.0.1:8080`.
- **Backend Spring Boot (`127.0.0.1:8080`):** Empaquetado como JAR ejecutable en `/opt/microservicios-pms/app.jar` y gestionado en segundo plano por **`systemd`** (`microservicios-pms.service`) bajo el usuario sin privilegios `springapp`, con arranque y reinicio automáticos.
- **Seguridad de red (Security Group + UFW):** Solo están expuestos a internet los puertos **`22` (SSH)** y **`80` (HTTP)**. El puerto **`8080`** permanece cerrado al exterior (`server.address=127.0.0.1`).
- **Base de datos (AWS RDS MySQL, puerto `3306`):** Base de datos relacional `pms` persistente e independiente del ciclo de vida de la EC2.

---

## Endpoints de la API REST

Todos los endpoints se consumen en `http://(ipv4 pública dinámica)` seguido de su ruta.

### Entidades / Tablas (CRUD completo)
Cada una de las 5 tablas de la base de datos cuenta con su CRUD estándar (`GET`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}`):

| Tabla | Ruta base | Permisos y rutas adicionales |
|---|---|---|
| `categoria` | `/api/categoria` | `GET` público; escritura solo `ADMIN`. |
| `producto` | `/api/producto` | `GET` público (incluye `GET /categoria/{idCategoria}`); escritura solo `ADMIN`. |
| `usuario` | `/api/usuario` | CRUD solo `ADMIN`; incluye `GET /perfil` (autenticado). |
| `pedido` | `/api/pedido` | `POST` y `GET /mis-pedidos` (autenticado); resto del CRUD solo `ADMIN`. |
| `detalle_pedido` | `/api/detallePedido` | CRUD para usuarios autenticados (incluye `GET /pedido/{idPedido}`). |

### Otros endpoints (Autenticación - `/api/auth`)
- `POST /api/auth/registro` *(Público)*: Registra una nueva cuenta de cliente con contraseña cifrada (BCrypt).
- `POST /api/auth/login` *(Público)*: Valida credenciales y retorna el token JWT Bearer (15 min) con el rol del usuario.

---

## Arquitectura y Tecnologías

Arquitectura cliente-servidor desacoplada detrás de un único punto de entrada: **Navegador -> Nginx (`:80`) -> Frontend React estático (`/var/www/pms-react`) y Proxy Reverso hacia Backend Spring Boot (`127.0.0.1:8080`, `systemd`) -> MySQL en AWS RDS (`:3306`, BD `pms`)**.  
El frontend es una SPA con React Context y `fetch` (Bearer JWT), y el backend es una API REST en capas (`controller -> services -> repository -> models`) con Spring Security (`STATELESS`), JWT y BCrypt.

- **Frontend:** React 18, Vite 5, React Router DOM 6, Materialize CSS, Vitest + Testing Library.
- **Backend:** Java 21, Spring Boot 4, Spring Data JPA (Hibernate), Spring Security, JWT (JJWT), BCrypt, Lombok, Swagger / OpenAPI 3, Maven.
- **BD y Cloud:** MySQL en AWS RDS, AWS EC2 (Ubuntu), Nginx y `systemd`.

---

## Estructura del Repositorio

```text
pasteleriaMS-react/
├── front/                           # Aplicación Frontend (React + Vite)
│   ├── .env.development             # VITE_API_URL=http://localhost:8080/api
│   ├── .env.production              # VITE_API_URL=/api
│   ├── public/img/                  # Imágenes estáticas del catálogo y marca
│   └── src/
│       ├── components/              # Layout, Navbar, Footer, Carrito
│       ├── context/                 # AuthContext y CartContext
│       ├── pages/                   # Vistas de la tienda, perfil, pago, admin y tests
│       ├── services/                # api.js y adminService.js
│       └── routes.jsx               # Definición de rutas SPA
└── back/                            # Backend API REST (Spring Boot)
    ├── pom.xml                      # Dependencias Maven (Java 21)
    └── src/main/
        ├── java/com/example/pms_react/
        │   ├── controller/          # 6 controladores REST (31 endpoints)
        │   ├── services/            # Lógica de negocio y validaciones
        │   ├── repository/          # 5 repositorios Spring Data JPA
        │   ├── models/              # Entidades JPA y DTOs de autenticación
        │   └── security/            # SecurityConfig, JwtFilter y JwtService
        └── resources/
            └── application.properties
```

---

## Ejecución Local, Compilación y Pruebas

### Backend (`back/`)
```bash
cd back
# Ejecutar en modo desarrollo (http://localhost:8080)
./mvnw spring-boot:run

# Empaquetar JAR para despliegue en EC2
./mvnw clean package -DskipTests
```
*(En Windows PowerShell usa `.\mvnw.cmd` en lugar de `./mvnw`.)*

### Frontend (`front/`)
```bash
cd front
npm install

# Ejecutar en modo desarrollo (http://localhost:5173, usa .env.development)
npm run dev

# Ejecutar pruebas unitarias (Vitest)
npm run test:run

# Compilar build de producción en dist/ (usa .env.production)
npm run build
```
