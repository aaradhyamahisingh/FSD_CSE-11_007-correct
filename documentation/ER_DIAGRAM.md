# ER diagram
```mermaid
erDiagram
  User ||--o{ Ticket : owns
  User ||--o{ Reply : owns
  Ticket ||--o{ Reply : has
```
