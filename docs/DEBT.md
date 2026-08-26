# Deuda Técnica y Deuda de UX/UI

Este documento lista las deudas técnicas y de experiencia de usuario identificadas en la fase inicial de desarrollo del Sistema Experto SRA. Su propósito es servir como una hoja de ruta de mantenimiento y mejora continua.

## Deuda Técnica 🛠️

1. **Falta de Pruebas Automatizadas**: 
   - No hay cobertura de pruebas unitarias ni de integración. Se requiere implementar *Jest* para lógica del backend (motor de inferencia) y *React Testing Library* para los componentes visuales clave del frontend.
2. **Sistema de Migraciones Ausente**:
   - La inicialización y modificación del esquema de base de datos SQL Server depende de scripts estáticos en `db/`. Se debe migrar a un ORM maduro o a una herramienta de migración (ej. Prisma, TypeORM, o Flyway) para llevar un control de versiones de la base de datos robusto.
3. **Validaciones en el Servidor Limitadas**:
   - Los datos recibidos por la API REST confían implícitamente en el formato enviado por el cliente. Se necesita incorporar librerías de validación por esquema como *Zod* o *Joi*.
4. **Manejo de Errores Global en Frontend**:
   - Faltan *Error Boundaries* en React para capturar caídas silenciosas en el árbol de componentes sin romper toda la SPA.
5. **Autenticación Parcial**:
   - El sistema de login JWT base está listo, pero falta implementar el refresco automático de tokens (refresh tokens) y políticas más estrictas de bloqueo de fuerza bruta (Rate Limiting).
6. **Falta de Dockerización y CI/CD**:
   - El proyecto aún no cuenta con `Dockerfile` ni `docker-compose.yml` para estandarizar los entornos de desarrollo y producción. Tampoco hay pipelines configurados (ej. GitHub Actions) para la integración y despliegue continuo (CI/CD), linteo automático o despliegues.

## Deuda de UX / UI 🎨

1. **Estados de Carga en Inferencia**:
   - Al pasar de una pregunta a la siguiente, la transición es inmediata pero carece de un estado de carga (skeleton loaders o spinners discretos) para retroalimentar al usuario cuando la latencia de red sea alta.
2. **Accesibilidad (a11y) Básica**:
   - La navegación completa por teclado (Tab) no está plenamente optimizada en los formularios dinámicos. Se deben revisar los atributos `aria-label` y el `focus-trap` en modales.
3. **Diseño Responsivo Extremo**:
   - Aunque la app funciona en móviles modernos, la visualización de los diagnósticos largos se superpone parcialmente en resoluciones de ancho inferior a 320px (teléfonos antiguos).
4. **Micro-interacciones**:
   - Faltan transiciones suaves (fades o slides) al avanzar en el árbol de preguntas, lo que hace que los saltos de interfaz se sientan algo bruscos.
