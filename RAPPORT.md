# Rapport de Retour d'Experience - TechStore

## 1. Choix Techniques
- Stack MERN (MongoDB Atlas, Express, React TypeScript, Node.js)
- Authentification JWT + bcryptjs avec gestion des roles (Admin/Client)
- Paiement securise Stripe Checkout (mode test) et decrementation automatique des stocks

## 2. Qualite, Tests et DevOps
- Tests Backend (Jest + Supertest) et Frontend (Vitest + React Testing Library)
- Conteneurisation Docker (Dockerfile + docker-compose.yml) et CI/CD GitHub Actions

## 3. Difficultes et Solutions
- Gestion des ports en mode test via separation de server.js
- Validation securisee des commandes et stocks apres confirmation Stripe
- Isolation des variables sensibles (.env) via .gitignore et .env.example
