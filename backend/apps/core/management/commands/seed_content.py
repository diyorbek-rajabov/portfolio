"""
Populate the database with editable starter content.

Everything created here is placeholder copy meant to be replaced from the
admin dashboard. Run with --force to wipe and recreate content models.
"""
from datetime import date

from django.core.management.base import BaseCommand
from django.db import transaction

from apps.education.models import Education
from apps.experience.models import Experience
from apps.profiles.models import Profile, SiteSettings
from apps.projects.models import Project, Technology
from apps.services.models import Service
from apps.skills.models import Skill, SkillCategory

TECHS = [
    ("Next.js", "nextdotjs"),
    ("React", "react"),
    ("TypeScript", "typescript"),
    ("Tailwind CSS", "tailwindcss"),
    ("Python", "python"),
    ("Django", "django"),
    ("PostgreSQL", "postgresql"),
    ("Redis", "redis"),
    ("Docker", "docker"),
    ("Framer Motion", "framer"),
    ("Celery", "celery"),
    ("WebSocket", "socketdotio"),
]

PROJECTS = [
    {
        "slug": "ledgerline",
        "is_featured": True,
        "year": 2025,
        "title_uz": "Ledgerline",
        "title_en": "Ledgerline",
        "category_uz": "Moliyaviy platforma",
        "category_en": "Finance platform",
        "role_uz": "Full-stack dasturchi",
        "role_en": "Full-stack developer",
        "summary_uz": "Kichik bizneslar uchun real vaqtdagi daromad va xarajatlar tahlili, byudjet rejalashtirish va hisobotlar platformasi.",
        "summary_en": "Real-time revenue and expense analytics, budget planning and reporting for small businesses.",
        "overview_uz": "Ledgerline — bir nechta bank hisoblari va to'lov tizimlaridan tranzaksiyalarni yagona panelga yig'uvchi veb-ilova.",
        "overview_en": "Ledgerline is a web application that aggregates transactions from multiple accounts and payment providers into a single dashboard.",
        "problem_uz": "Bizneslar moliyaviy ma'lumotlarni bir nechta jadval va tizimlarda yuritgan, bu esa xatolar va kechikkan qarorlarga olib kelgan.",
        "problem_en": "Teams tracked finances across scattered spreadsheets and tools, which led to errors and slow decisions.",
        "solution_uz": "Tranzaksiyalarni avtomatik toifalash, real vaqtdagi grafiklar va eksport qilinadigan hisobotlarga ega yagona platforma qurildi.",
        "solution_en": "A single platform with automatic categorisation, live charts and exportable reports.",
        "features_uz": "Real vaqtdagi tahlil paneli\nAvtomatik tranzaksiya toifalash\nByudjet ogohlantirishlari\nPDF va CSV hisobotlar\nRolga asoslangan kirish",
        "features_en": "Real-time analytics dashboard\nAutomatic transaction categorisation\nBudget alerts\nPDF and CSV reports\nRole-based access control",
        "architecture_uz": "Next.js frontend Django REST API bilan ishlaydi. Og'ir hisob-kitoblar Celery navbatlarida bajariladi, natijalar Redis'da keshlanadi, asosiy ma'lumotlar PostgreSQL'da.",
        "architecture_en": "A Next.js frontend talks to a Django REST API. Heavy aggregation runs in Celery workers, results are cached in Redis and PostgreSQL is the source of truth.",
        "challenges_uz": "Katta hajmdagi tranzaksiyalarni sekinlashmasdan agregatsiya qilish uchun materiallashtirilgan ko'rinishlar va indekslar ishlatildi.",
        "challenges_en": "Aggregating large transaction volumes without slowing the UI required materialised views and careful indexing.",
        "results_uz": "Hisobot tayyorlash vaqti sezilarli qisqardi va jamoa moliyaviy holatni bitta joydan kuzata boshladi.",
        "results_en": "Report preparation time dropped noticeably and the team now monitors finances from one place.",
        "live_url": "https://example.com",
        "github_url": "https://github.com",
        "techs": ["Next.js", "TypeScript", "Django", "PostgreSQL", "Redis", "Celery"],
    },
    {
        "slug": "studyloop",
        "is_featured": False,
        "year": 2025,
        "title_uz": "StudyLoop",
        "title_en": "StudyLoop",
        "category_uz": "Ta'lim texnologiyasi",
        "category_en": "EdTech",
        "role_uz": "Frontend yetakchisi",
        "role_en": "Frontend lead",
        "summary_uz": "Talabalar uchun takrorlash kartalari, rejalashtirish va progressni kuzatish ilovasi.",
        "summary_en": "Spaced-repetition flashcards, study planning and progress tracking for students.",
        "overview_uz": "StudyLoop o'quvchilarga materiallarni samarali takrorlashga yordam beradi.",
        "overview_en": "StudyLoop helps learners review material efficiently with a spaced-repetition engine.",
        "problem_uz": "Talabalar nimani va qachon takrorlashni bilmas edi.",
        "problem_en": "Students did not know what to review and when.",
        "solution_uz": "Har bir karta uchun keyingi takrorlash vaqtini hisoblaydigan algoritm va qulay interfeys.",
        "solution_en": "An algorithm that schedules each card's next review, wrapped in a focused interface.",
        "features_uz": "Takrorlash algoritmi\nKunlik reja\nOflayn rejim\nStatistika",
        "features_en": "Spaced-repetition scheduler\nDaily plan\nOffline mode\nProgress statistics",
        "architecture_uz": "React + TypeScript frontend, Django REST API va PostgreSQL.",
        "architecture_en": "React + TypeScript frontend, Django REST API and PostgreSQL.",
        "challenges_uz": "Oflayn o'zgarishlarni server bilan ziddiyatsiz sinxronlash.",
        "challenges_en": "Syncing offline changes with the server without conflicts.",
        "results_uz": "Foydalanuvchilar takrorlash odatini barqaror shakllantirdi.",
        "results_en": "Users built a consistent review habit.",
        "live_url": "https://example.com",
        "github_url": "https://github.com",
        "techs": ["React", "TypeScript", "Django", "PostgreSQL"],
    },
    {
        "slug": "taskforge",
        "is_featured": False,
        "year": 2024,
        "title_uz": "TaskForge",
        "title_en": "TaskForge",
        "category_uz": "Jamoa vositasi",
        "category_en": "Team productivity",
        "role_uz": "Full-stack dasturchi",
        "role_en": "Full-stack developer",
        "summary_uz": "Real vaqtdagi hamkorlik bilan kanban uslubidagi vazifalarni boshqarish vositasi.",
        "summary_en": "Kanban-style task management with real-time collaboration.",
        "overview_uz": "TaskForge jamoalarga vazifalarni rejalashtirish va kuzatishda yordam beradi.",
        "overview_en": "TaskForge helps teams plan and track work together.",
        "problem_uz": "Jamoa a'zolari bir-birining o'zgarishlarini kech ko'rardi.",
        "problem_en": "Team members saw each other's changes too late.",
        "solution_uz": "WebSocket orqali jonli yangilanishlar va optimistik UI.",
        "solution_en": "Live updates over WebSockets with an optimistic UI.",
        "features_uz": "Drag-and-drop kanban\nJonli yangilanishlar\nIzohlar va eslatmalar\nFaoliyat tarixi",
        "features_en": "Drag-and-drop kanban\nLive updates\nComments and mentions\nActivity history",
        "architecture_uz": "Next.js, Django Channels, Redis va PostgreSQL.",
        "architecture_en": "Next.js, Django Channels, Redis and PostgreSQL.",
        "challenges_uz": "Bir vaqtda tahrirlashda tartibni saqlash.",
        "challenges_en": "Preserving ordering under concurrent edits.",
        "results_uz": "Jamoa yig'ilishlari soni kamaydi, holat hamma uchun shaffof bo'ldi.",
        "results_en": "Fewer status meetings and full transparency for the team.",
        "live_url": "https://example.com",
        "github_url": "https://github.com",
        "techs": ["Next.js", "Django", "Redis", "PostgreSQL", "WebSocket"],
    },
    {
        "slug": "atlas-commerce",
        "is_featured": False,
        "year": 2024,
        "title_uz": "Atlas Commerce",
        "title_en": "Atlas Commerce",
        "category_uz": "Elektron tijorat",
        "category_en": "E-commerce",
        "role_uz": "Backend dasturchi",
        "role_en": "Backend developer",
        "summary_uz": "Tezkor katalog, savat va buyurtmalarni boshqarish paneliga ega headless do'kon.",
        "summary_en": "A headless store with a fast catalogue, cart and order management dashboard.",
        "overview_uz": "Atlas Commerce — headless arxitekturadagi onlayn do'kon.",
        "overview_en": "Atlas Commerce is a headless online store.",
        "problem_uz": "Eski do'kon sekin yuklanar va mobil qurilmalarda noqulay edi.",
        "problem_en": "The legacy store loaded slowly and was awkward on mobile.",
        "solution_uz": "Server tomonda render qilinadigan katalog va REST API.",
        "solution_en": "A server-rendered catalogue backed by a REST API.",
        "features_uz": "Mahsulot filtrlari\nSavat va checkout\nBuyurtmalar paneli\nSEO optimizatsiya",
        "features_en": "Product filtering\nCart and checkout\nOrders dashboard\nSEO optimisation",
        "architecture_uz": "Next.js, Django REST Framework, PostgreSQL, Docker.",
        "architecture_en": "Next.js, Django REST Framework, PostgreSQL, Docker.",
        "challenges_uz": "Ombor qoldig'ini parallel buyurtmalarda to'g'ri hisoblash.",
        "challenges_en": "Keeping stock counts correct under concurrent orders.",
        "results_uz": "Sahifalar tezroq yuklanadi va mobil tajriba yaxshilandi.",
        "results_en": "Faster page loads and a much better mobile experience.",
        "live_url": "https://example.com",
        "github_url": "https://github.com",
        "techs": ["Next.js", "Django", "PostgreSQL", "Docker"],
    },
]

SKILLS = [
    ("frontend", "Frontend dasturlash", "Frontend Development", "layout", [
        ("React", "react", "core"), ("Next.js", "nextdotjs", "core"), ("TypeScript", "typescript", "core"),
        ("Tailwind CSS", "tailwindcss", "core"), ("Framer Motion", "framer", "proficient"), ("GSAP", "greensock", "familiar"),
    ]),
    ("backend", "Backend dasturlash", "Backend Development", "server", [
        ("Python", "python", "core"), ("Django", "django", "core"), ("Django REST Framework", "django", "core"),
        ("FastAPI", "fastapi", "proficient"), ("Celery", "celery", "familiar"),
    ]),
    ("database", "Ma'lumotlar bazasi", "Database Design", "database", [
        ("PostgreSQL", "postgresql", "core"), ("Redis", "redis", "proficient"), ("SQLite", "sqlite", "proficient"),
    ]),
    ("devops", "DevOps va deploy", "DevOps & Deployment", "cloud", [
        ("Docker", "docker", "proficient"), ("Vercel", "vercel", "proficient"), ("GitHub Actions", "githubactions", "familiar"),
        ("Nginx", "nginx", "familiar"), ("Linux", "linux", "proficient"),
    ]),
    ("tools", "Vositalar", "Tools & Technologies", "wrench", [
        ("Git", "git", "core"), ("Figma", "figma", "proficient"), ("Postman", "postman", "proficient"), ("VS Code", "vscodium", "core"),
    ]),
]

# Real work experience is added from the admin dashboard; the section stays hidden while it is empty.
EXPERIENCE: list[dict] = []

SERVICES = [
    ("code", "Full-Stack veb dasturlash", "Full-Stack Web Development",
     "G'oyadan productiongacha: frontend, backend va ma'lumotlar bazasi bitta qo'lda.",
     "From idea to production: frontend, backend and database under one roof."),
    ("layout", "Frontend muhandisligi", "Frontend Engineering",
     "Tez, qulay va chiroyli interfeyslar — React, Next.js va TypeScript bilan.",
     "Fast, accessible and polished interfaces with React, Next.js and TypeScript."),
    ("server", "Backend va REST API", "Backend & REST API Development",
     "Xavfsiz, hujjatlashtirilgan va masshtablanuvchi API'lar Django REST Framework'da.",
     "Secure, documented and scalable APIs with Django REST Framework."),
    ("app-window", "Veb-ilovalar", "Web Application Development",
     "Dashboardlar, SaaS va ichki vositalar — real biznes jarayonlari uchun.",
     "Dashboards, SaaS products and internal tools built around real workflows."),
    ("database", "Ma'lumotlar bazasi arxitekturasi", "Database Architecture",
     "To'g'ri modellashtirish, indekslar va migratsiyalar bilan PostgreSQL sxemalari.",
     "PostgreSQL schemas with sound modelling, indexing and migrations."),
    ("gauge", "Ishlash tezligini optimallashtirish", "Performance Optimization",
     "Core Web Vitals, keshlash va so'rovlarni optimallashtirish orqali tezlik.",
     "Speed through Core Web Vitals work, caching and query optimisation."),
]


class Command(BaseCommand):
    help = "Seed the database with editable starter portfolio content."

    def add_arguments(self, parser):
        parser.add_argument("--force", action="store_true", help="Delete existing content first.")

    @transaction.atomic
    def handle(self, *args, force: bool = False, **options):
        if Project.objects.exists() and not force:
            self.stdout.write(self.style.WARNING("Content already exists. Use --force to recreate."))
            return
        if force:
            for model in (Project, Technology, Skill, SkillCategory, Experience, Education, Service):
                model.objects.all().delete()

        profile = Profile.load()
        profile.name = "Rajabov Diyorbek"
        profile.initials = "RD"
        profile.intro_uz = (
            'Qarshilik full-stack dasturchiman. Python, Django va Next.js yordamida real muammolarni hal qiladigan veb-ilovalar yarataman — AI platformalardan tortib CRM va savdo tizimlarigacha.'
        )
        profile.intro_en = (
            "I'm a full-stack developer from Qarshi, Uzbekistan. I build web apps that solve real problems with Python, Django and Next.js — from AI platforms to CRM and point-of-sale systems."
        )
        profile.story_uz = (
            "Dasturlashni bir yil oldin o'rganishni boshladim. Tez orada oddiy sayt yasash menga kamlik qila boshladi — men to'liq tizimni boshidan oxirigacha o'zim qurishni xohladim.\n\nBugun Python, Django va Next.js yordamida haqiqiy foydalanuvchilar uchun ilovalar yarataman: o'quv markazlari uchun CRM, do'konlar uchun savdo tizimi va AI platforma. Interfeys, backend, ma'lumotlar bazasi va serverga joylash — hammasini o'zim qilaman."
        )
        profile.story_en = (
            "I started learning to code a year ago. Building simple websites soon wasn't enough — I wanted to build a complete system from start to finish on my own.\n\nToday I build apps for real users with Python, Django and Next.js: a CRM for learning centers, a sales system for shops and an AI platform. Interface, backend, database and deployment — I handle all of it myself."
        )
        profile.philosophy_uz = (
            'Yaxshi kod — keyingi dasturchi ham bemalol tushuna oladigan kod.'
        )
        profile.philosophy_en = (
            'Good code is code the next developer can easily understand.'
        )
        profile.approach_uz = (
            "Avval muammoni va foydalanuvchi ehtiyojini tushunaman\nKichik qadamlar bilan quraman va har birini sinab ko'raman\nXavfsizlik, tezlik va testlarga alohida e'tibor beraman"
        )
        profile.approach_en = (
            'First I understand the problem and what users need\nI build in small steps and test each one\nI pay close attention to security, speed and tests'
        )
        profile.goals_uz = (
            'Kuchli jamoada tajriba orttirish va minglab odamlar har kuni foydalanadigan mahsulotlar yaratish.'
        )
        profile.goals_en = (
            'Grow inside a strong team and build products thousands of people use every day.'
        )
        profile.interests_uz = ""
        profile.interests_en = ""
        profile.location_uz = "Qarshi, O'zbekiston"
        profile.location_en = "Qarshi, Uzbekistan"
        profile.email = "diyorbekkkrajabovv700@gmail.com"
        profile.github_url = "https://github.com/diyorbek-rajabov"
        profile.instagram_url = "https://instagram.com/rajabov_dev"
        profile.telegram_url = "https://t.me"
        profile.years_experience = None
        profile.save()

        site = SiteSettings.load()
        site.seo_title_uz = "Rajabov Diyorbek — Full-Stack dasturchi"
        site.seo_title_en = "Rajabov Diyorbek — Full-Stack Developer"
        site.seo_description_uz = "Next.js, React, Django va PostgreSQL bilan zamonaviy veb-ilovalar yaratuvchi full-stack dasturchi portfoliosi."
        site.seo_description_en = "Portfolio of a full-stack developer building modern web applications with Next.js, React, Django and PostgreSQL."
        site.save()

        techs = {name: Technology.objects.create(name=name, icon=icon) for name, icon in TECHS}

        for index, data in enumerate(PROJECTS, start=1):
            data = dict(data)
            tech_names = data.pop("techs")
            project = Project.objects.create(order=index, is_published=True, **data)
            project.technologies.set([techs[n] for n in tech_names])

        for c_index, (slug, name_uz, name_en, icon, skills) in enumerate(SKILLS, start=1):
            category = SkillCategory.objects.create(slug=slug, name_uz=name_uz, name_en=name_en, icon=icon, order=c_index)
            for s_index, (name, s_icon, level) in enumerate(skills, start=1):
                Skill.objects.create(category=category, name=name, icon=s_icon, level=level, order=s_index)

        for index, data in enumerate(EXPERIENCE, start=1):
            Experience.objects.create(order=index, **data)

        for index, (icon, t_uz, t_en, d_uz, d_en) in enumerate(SERVICES, start=1):
            Service.objects.create(order=index, icon=icon, title_uz=t_uz, title_en=t_en, description_uz=d_uz, description_en=d_en)

        self.stdout.write(self.style.SUCCESS("Starter content created. Edit everything from the admin dashboard."))
