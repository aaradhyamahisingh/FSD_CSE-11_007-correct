# ER diagram
```mermaid
erDiagram
  User ||--o{ Book : owns
  User ||--o{ Loan : owns
  Book ||--o{ Loan : has
```
