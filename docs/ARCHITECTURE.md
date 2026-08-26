# Documentación de Arquitectura (SRA)

El **Sistema Experto SRA** (Sistema de Razonamiento Automatizado) utiliza una arquitectura cliente-servidor clásica de 3 capas, optimizada para la evaluación dinámica de reglas lógicas.

## 1. Capas del Sistema

### Capa de Presentación (Frontend)
- **Tecnología**: React 19, TypeScript, Vite.
- **Responsabilidad**: Consumir la API y renderizar dinámicamente las preguntas del árbol. Mantiene en su estado (`useState`/`Context`) el diccionario de hechos (`facts`) que el usuario va contestando. No toma decisiones lógicas por sí mismo.

### Capa de Lógica de Negocio (Backend)
- **Tecnología**: Node.js, Express, TypeScript.
- **Responsabilidad**: Contiene el **Motor de Inferencia**. Expone endpoints REST para que el cliente solicite el siguiente paso o un diagnóstico final. 
- **Flujo de Inferencia**:
  1. El cliente envía un diccionario de hechos: `{ fiebre: true, tos: false }`.
  2. El `InferenceEngine` recorre el árbol de decisión alojado en memoria (previamente cargado desde la BD).
  3. Si llega a una hoja, invoca el sistema de Reglas (Rules) para encontrar el diagnóstico (enfermedad) que coincida perfectamente con los hechos dados.
  4. Devuelve el diagnóstico o, en caso de no haber llegado a una hoja, devuelve el siguiente nodo.

### Capa de Datos (Base de Datos)
- **Tecnología**: Microsoft SQL Server.
- **Responsabilidad**: Persistir el estado del sistema, los usuarios (hashes, roles), y sobre todo, la topología del árbol de decisión (Knowledge Base).

## 2. Diagrama de Flujo (Motor de Inferencia)

```mermaid
graph TD
    A[Usuario responde pregunta] --> B[Frontend actualiza Facts]
    B --> C{Llamada POST /api/diagnosis/infer}
    C --> D[Backend: Carga Facts actuales]
    D --> E{¿Alcanza nodo hoja?}
    E -- NO --> F[Retorna siguiente QuestionNode]
    F --> A
    E -- SÍ --> G[Evalúa Reglas vs Facts]
    G --> H[Encuentra Enfermedad]
    H --> I[Retorna Diagnóstico Final al Usuario]
```
