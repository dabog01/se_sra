# Referencia de la API (API Reference)

Esta documentación describe los principales endpoints expuestos por el backend del Sistema Experto SRA.

## Base URL
`http://localhost:4000/api`

---

## 1. Knowledge Base (Árbol de Decisión)

### `GET /knowledge/tree`
Recupera el árbol completo de decisiones desde la base de datos y lo estructura jerárquicamente a partir de la raíz (Nodo 1).

**Respuesta Exitosa (200 OK):**
```json
{
  "question": "¿Presenta fiebre?",
  "factKey": "fiebre",
  "type": "boolean",
  "yesNext": { ... },
  "noNext": { ... }
}
```

---

## 2. Diagnóstico (Inference Engine)

### `POST /diagnosis/infer`
Evalúa los síntomas enviados por el cliente contra el motor de inferencia y devuelve el diagnóstico resultante o el siguiente nodo del árbol.

**Cuerpo de la Solicitud:**
```json
{
  "facts": {
    "fiebre": true,
    "temperatura": 39.5,
    "tos": false
  }
}
```

**Respuesta Exitosa (200 OK):**
```json
{
  "diagnosis": "Posible Influenza",
  "treatment": "Descanso, hidratación, antipiréticos...",
  "confidence": 0.85
}
```

---

## 3. Autenticación

### `POST /auth/login`
Autentica a un usuario y devuelve un JSON Web Token (JWT).

**Cuerpo de la Solicitud:**
```json
{
  "username": "admin",
  "password": "password123"
}
```

**Respuesta Exitosa (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin"
  }
}
```
