# Manual de Despliegue (Deployment)

Este documento describe los pasos generales recomendados para llevar el Sistema Experto SRA desde un entorno local a un entorno de producción en la nube.

## 1. Preparación de la Base de Datos

En producción, no se debe usar una base de datos local.
1. Contrata un servicio SQL Server gestionado (ej. **Azure SQL Database** o **Amazon RDS for SQL Server**).
2. Obtén la cadena de conexión (Connection String).
3. Conéctate a la BD de producción y ejecuta los scripts `db/schema.sql` y `db/insert.sql`.

## 2. Despliegue del Backend (Node.js)

El backend debe alojarse en un servidor capaz de ejecutar Node.js (ej. **Render, Heroku, AWS Elastic Beanstalk** o un VPS con Ubuntu/Nginx).

1. **Variables de Entorno**: Configura las variables de `.env.example` en el panel de tu proveedor de nube, apuntando a tu nueva Azure SQL Database.
2. **Build**:
   ```bash
   npm install
   npm run build
   ```
3. **Inicio**: El comando de inicio (Start Command) de tu servidor debe ser:
   ```bash
   node dist/index.js
   ```

## 3. Despliegue del Frontend (React + Vite)

El frontend, al ser una SPA estática, debe alojarse en un CDN estático como **Vercel, Netlify, o AWS S3 + CloudFront**.

1. **Variables de Entorno**: En el panel de Vercel/Netlify, configura la variable `VITE_API_URL` para que apunte a la URL pública de tu backend recién desplegado (ej. `https://sra-backend.onrender.com/api`).
2. **Build Command**: `npm run build`
3. **Output Directory**: `dist`
4. Despliega y asegúrate de configurar las reglas de reescritura para SPAs (rewrites) hacia `index.html` para que el enrutamiento de React Router funcione correctamente al recargar la página.

---

*(Nota: En el futuro, se recomienda encarecidamente utilizar contenedores **Docker** para unificar y aislar estos despliegues).*
