<div align="center">
  <h1>🧠 SRA - Sistema Experto</h1>
  <p><i>Un sistema inteligente de diagnóstico (SRA) construido con React, Node.js y TypeScript</i></p>
</div>

<br />

## 🌟 Descripción del Proyecto

El **Sistema Experto SRA** (Sistema de Razonamiento Automatizado) es una aplicación web integral diseñada para realizar diagnósticos basados en reglas. Emplea un motor de inferencia alojado en el backend que evalúa síntomas utilizando un árbol de decisiones para sugerir diagnósticos médicos o técnicos precisos.

## 🛠️ Tecnologías Usadas

Este proyecto está construido bajo una arquitectura cliente-servidor robusta y moderna:

### Frontend
- **React 19** + **Vite**: Para una interfaz rápida, modular y reactiva.
- **TypeScript**: Para tipado estático y mayor seguridad en el código.
- **CSS Modular**: Estilos independientes y responsivos.

### Backend
- **Node.js** + **Express**: Servidor eficiente y ligero.
- **TypeScript**: Consistencia entre el frontend y el backend.
- **SQL Server**: Base de datos relacional robusta (a través del paquete `mssql`).
- **Autenticación (JWT & bcryptjs)**: Acceso seguro de usuarios al sistema.

## 📂 Estructura del Repositorio

El proyecto está dividido en tres carpetas principales:

```
se_sra/
├── backend/       # Motor de inferencia, API REST, y servicios de diagnóstico.
├── frontend/      # Aplicación web en React, interfaces y cliente de API.
└── db/            # Scripts SQL (esquema inicial e inserciones de prueba).
```

## 🚀 Instalación y Ejecución

Sigue estos pasos para levantar el entorno de desarrollo local.

### 1. Requisitos Previos
- [Node.js](https://nodejs.org/) (Versión 18 o superior recomendada)
- Instancia de **SQL Server** en funcionamiento.

### 2. Configurar la Base de Datos
1. Ve a la carpeta `/db`.
2. Ejecuta `schema.sql` en tu servidor SQL Server para crear la estructura.
3. Ejecuta `insert.sql` para tener algunos datos base de prueba.

### 3. Iniciar el Backend
```bash
cd backend
npm install

# (Recomendado) Crea un archivo .env en la raíz de 'backend/' con tus variables de conexión a SQL Server y JWT_SECRET

npm run dev
```

### 4. Iniciar el Frontend
En una terminal nueva:
```bash
cd frontend
npm install
npm run dev
```

El servidor del frontend debería estar corriendo (por lo general en `http://localhost:5173`) y conectándose a tu backend local.

## 🤝 Contribuciones

Si deseas colaborar con el código, por favor asegúrate de seguir las convenciones de nuestro **Git Flow**:
- Nunca hacer push directo a `main`.
- Trabajar siempre en ramas `feat/*`, `bug/*` o `sprint/*`.
- Integrar cambios primero a `feature` (o `hotfix`), luego a `develop` usando merge `--no-ff`.

---
*Desarrollado con ❤️ para la asignatura de Sistemas Expertos.*