# Portfolio Full-Stack — Modou Fall

Portfolio professionnel développé avec **Django 6** (REST API) et **Angular 21** (SSR/Prerendering).

## Technologies

### Backend
- Python 3.12+
- Django 6.0
- Django REST Framework
- PostgreSQL (Supabase)
- JWT Authentication (SimpleJWT)
- Cloudinary (médias)
- Gmail SMTP (formulaire de contact)

### Frontend
- Angular 21 (SSR + Prerendering)
- TypeScript
- SCSS
- Standalone Components
- Dark mode complet

### Déploiement
- **Backend** : Render
- **Frontend** : Vercel
- **Base de données** : Supabase (PostgreSQL)
- **Médias** : Cloudinary

## Installation

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
ng serve
```

## Structure du projet
```
portfolio-fullstack/
├── backend/              # Django REST API
│   ├── accounts/         # Gestion utilisateurs + MFA
│   ├── projects/         # Projets portfolio
│   ├── experience/       # Parcours professionnel
│   ├── skills/           # Compétences techniques
│   ├── blog/             # Articles de blog
│   └── contact/          # Formulaire de contact
└── frontend/             # Application Angular 21
    ├── src/app/
    │   ├── core/         # Services, guards, interceptors
    │   ├── features/     # Modules fonctionnels (public + admin)
    │   └── shared/       # Composants partagés
    └── ...
```

## Configuration

### Variables d'environnement (.env)
- **Base de données** : Identifiants PostgreSQL (Supabase)
- **Django** : SECRET_KEY, DEBUG, ALLOWED_HOSTS
- **Email** : Configuration SMTP Gmail
- **Cloudinary** : CLOUD_NAME, API_KEY, API_SECRET
- **CORS** : URLs autorisées

## Fonctionnalités

### Site public
- Page d'accueil avec présentation dynamique
- Liste et détail des projets (filtres, recherche)
- Articles de blog avec Markdown
- Formulaire de contact sécurisé (honeypot anti-spam)
- CV téléchargeable
- Page expérience avec filtres + timeline
- Support bilingue FR/EN
- Dark mode

### Dashboard admin
- Gestion complète des projets, articles, compétences, expériences
- Boîte de réception des messages
- Authentification MFA (TOTP)
- Tableau de bord avec KPI
- Archives (projets et messages)
- Dark mode cohérent

## Auteur

**Modou Fall**
- Data Engineer | Full-Stack Developer
- LinkedIn : [linkedin.com/in/modou-fall-a81a27260](https://www.linkedin.com/in/modou-fall-a81a27260)
- GitHub : [github.com/serignemodou85](https://github.com/serignemodou85)

## Licence

© 2024-2025 Modou Fall — Tous droits réservés
