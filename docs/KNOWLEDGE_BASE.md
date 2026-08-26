# Manual de la Base de Conocimiento

Este documento explica cómo mantener y actualizar el conocimiento del Sistema Experto. Toda la "inteligencia" del SRA reside en la base de datos SQL Server.

## 1. Entender el Modelo de Datos

La base de datos utiliza principalmente dos tablas para la inferencia:

### `QuestionNode`
Representa un nodo en el árbol de decisión. Puede ser una pregunta booleana (Sí/No) o una pregunta numérica/temperatura (Mayor/Menor al umbral).
- `NodeId`: Identificador único (La raíz siempre es el 1).
- `QuestionText`: La pregunta que se le muestra al usuario (Ej. *"¿Presenta tos seca?"*).
- `FactKey`: El identificador interno de la variable (Ej. `tos_seca`).
- `NodeType`: Puede ser `boolean` o `temperature`.
- `YesNextNodeId` / `NoNextNodeId`: Apunta al siguiente nodo si la respuesta es Sí o No.
- `IsDiagnoseYes` / `IsDiagnoseNo`: Si está en `true`, significa que la rama termina ahí y se debe emitir un diagnóstico basado en las reglas.

### `Rules` (Actualmente migradas a la lógica de base de datos)
Las reglas determinan qué enfermedad se diagnostica en función del conjunto de hechos (`facts`) recolectados hasta llegar a una hoja del árbol (`IsDiagnose = true`).

## 2. Cómo agregar un nuevo síntoma / pregunta

Para agregar un nodo entre dos nodos existentes (por ejemplo, entre el Nodo 1 y el Nodo 2):

1. **Crear el nuevo nodo**:
   ```sql
   INSERT INTO QuestionNode (NodeId, QuestionText, FactKey, NodeType, YesNextNodeId, NoNextNodeId)
   VALUES (99, '¿Siente fatiga extrema?', 'fatiga_extrema', 'boolean', 2, 3);
   ```
2. **Actualizar el nodo padre**:
   ```sql
   UPDATE QuestionNode
   SET YesNextNodeId = 99
   WHERE NodeId = 1;
   ```

## 3. Consideraciones Importantes
- **Evitar Ciclos**: El motor de inferencia actual asume un Árbol (o Grafo Acíclico Dirigido). Un ciclo infinito romperá la aplicación frontend.
- **Raíz Fija**: El código del backend (`knowledgeRoutes.ts`) asume que el árbol siempre empieza consultando el `NodeId = 1`. Nunca borres el nodo 1 sin ajustar el código.
