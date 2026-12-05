# TechStore - Application E-Commerce MERN

## Architecture
- backend/ : API Node.js, Express, MongoDB, JWT, Stripe + Tests Jest/Supertest
- frontend/ : React, TypeScript, Vite + Tests Vitest/RTL
- Docker & CI/CD : Dockerfile, docker-compose.yml, .github/workflows/ci.yml

## Installation
1. Backend : cd backend && npm install && cp .env.example .env && npm start
2. Frontend : cd frontend && npm install && npm run dev
3. Docker : docker-compose up --build
4. Tests : npm test (dans backend/ et frontend/)

## Identifiants de Test
- Admin : admin@techstore.tn / 123456
- Carte Stripe Test : 4242 4242 4242 4242 (Exp: 12/28, CVC: 123)
