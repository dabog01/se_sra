# Manual de Instalación (SRA)

Este documento describe los pasos detallados para configurar y levantar el entorno local del Sistema Experto SRA.

## 1. Requisitos Previos
- **Node.js**: Versión 18 o superior.
- **SQL Server**: Una instancia activa de Microsoft SQL Server (puede ser SQL Server Express).
- **Git**: Para clonar y manejar el repositorio.

## 2. Configuración de la Base de Datos
El proyecto requiere una base de datos relacional para alojar el motor de inferencia (árbol de decisiones, reglas y hechos).

1. Abre tu gestor de base de datos preferido (ej. SQL Server Management Studio o Azure Data Studio) y conéctate a tu instancia local.
2. Crea una nueva base de datos llamada `sesra` (o el nombre que prefieras).
3. Navega a la carpeta `db/` del repositorio.
4. Ejecuta el script `schema.sql` para crear las tablas necesarias (`QuestionNode`, `Facts`, etc.).
5. (Opcional pero recomendado) Ejecuta `insert.sql` para poblar el árbol de decisión inicial y tener datos de prueba listos.

## 3. Configuración del Backend
El backend expone la API REST y contiene el motor de inferencia.

1. Abre una terminal y navega a la carpeta del backend:
   ```bash
   cd backend
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Copia el archivo de variables de entorno de ejemplo:
   ```bash
   cp .env.example .env
   ```
   *(En Windows puedes usar `copy .env.example .env`)*
4. Edita el archivo `.env` recién creado e introduce las credenciales de tu base de datos SQL Server (`DB_USER`, `DB_PASSWORD`, `DB_SERVER`, `DB_DATABASE`).
5. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   El backend se ejecutará por defecto en `http://localhost:4000`.

## 4. Configuración del Frontend
El frontend es la interfaz de usuario en React.

1. Abre una **nueva** terminal y navega a la carpeta del frontend:
   ```bash
   cd frontend
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Copia el archivo de variables de entorno de ejemplo:
   ```bash
   cp .env.example .env
   ```
4. Verifica que `VITE_API_URL` en tu archivo `.env` apunte correctamente al backend (`http://localhost:4000/api`).
5. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   El frontend se ejecutará en `http://localhost:5173` (o el puerto consecutivo que Vite asigne si está ocupado).

## 5. Verificación
Ingresa a la URL del frontend en tu navegador. Deberías poder ver la pantalla de inicio y, al iniciar un diagnóstico, el sistema consultará el árbol desde tu base de datos local a través del backend.
