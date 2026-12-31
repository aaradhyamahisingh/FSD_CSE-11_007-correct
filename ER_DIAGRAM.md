# ER diagram
```mermaid
erDiagram
  User ||--o{ Event : owns
  User ||--o{ Registration : owns
  Event ||--o{ Registration : has
```
