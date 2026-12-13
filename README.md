<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/ui/logos/janun-logo-bn-white.svg">
    <img src="public/ui/logos/janun-logo-bn.svg" width="195" alt="জানুন">
  </picture>

# Janun · জানুন

**Your AI Guide to Every Government Service**

![AIBC 2026 Finalist](https://img.shields.io/badge/AIBC_2026-Finalist-006747) ![Domain CivicSphere](https://img.shields.io/badge/Domain-CivicSphere-164e63) ![Challenge Citizen First](https://img.shields.io/badge/Challenge-Citizen_First-a33b22)

[**Open the live demo**](https://janun-reality-check.dncorleone1211.chatgpt.site/) · [Five-minute tour](docs/DEMO_GUIDE.md) · [Data sheet](docs/DATA_SHEET.md) · [Architecture](docs/V33_ARCHITECTURE.md)

</div>

**পাসপোর্ট করতে কত টাকা লাগবে?** Rahim wants to know how much to bring to the passport office. The published fee answers part of his question. Travel, photocopies and a second visit can change his budget.

Janun helps people in Bangladesh find the right guide, check the source and prepare before leaving home. **আসল খরচ · Reality Check** puts the published rule beside reported experiences for a service and area. Fictional examples let judges explore the comparison even when local evidence is scarce.

> **Version note** · This tour describes the [live v33 demo](https://janun-reality-check.dncorleone1211.chatgpt.site/). The application source on this branch predates v33. Local builds will differ from the hosted experience.

## Try it in two minutes

| Open | Try | What to look for |
|---|---|---|
| [Search](https://janun-reality-check.dncorleone1211.chatgpt.site/services?q=jonmo%20nibondhon%20songsodhon) | Type `jonmo nibondhon songsodhon` | A Banglish query leads to birth registration correction. |
| [Ask](https://janun-reality-check.dncorleone1211.chatgpt.site/ask?demo=fee) | Ask `passport korte koto taka lagbe?` | Check the page count, validity and delivery speed behind the answer. |
| [Reality Check](https://janun-reality-check.dncorleone1211.chatgpt.site/experience?service=passport&area=savar) | Select Passport and Savar in Demo Guide | Compare the official reference with 12 fictional experiences. Switch to normal web view to hide the examples. |
| [Verify](https://janun-reality-check.dncorleone1211.chatgpt.site/verify?demo=fee) | Check a passport fee claim | Read the matching conditions and open the evidence before relying on the result. |

## What can a citizen do?

| Task | Live tools |
|---|---|
| Find a starting point | [Core Six](https://janun-reality-check.dncorleone1211.chatgpt.site/services?collection=core-six) brings together passport, birth registration, NID, Family Card, Farmer Card and TCB. Search accepts বাংলা, English and Banglish. |
| Prepare for a visit | Review available fees, time, documents, eligibility, steps and office details. Use [Readiness](https://janun-reality-check.dncorleone1211.chatgpt.site/readiness?demo=passport) to spot gaps. |
| Compare programmes | [Card guides](https://janun-reality-check.dncorleone1211.chatgpt.site/cards) distinguish Family Card and TCB. Confirm local schemes and dealer availability with the office. |
| Check a source | Follow [source links](https://janun-reality-check.dncorleone1211.chatgpt.site/sources), inspect [proof pages](https://janun-reality-check.dncorleone1211.chatgpt.site/proof) and check [notices](https://janun-reality-check.dncorleone1211.chatgpt.site/notices). |
| Plan admission | [DIU Admission](https://janun-reality-check.dncorleone1211.chatgpt.site/services/daffodil-international-university-admission) is a private university guide in Education. Check the semester and tuition directly with DIU. |
| Share a visit | Submit a report without entering a name. Print a Janun Card with a QR link to the comparison. [Reporting rules](docs/REALITY_CHECK.md) |
| Adjust the screen | Switch language, text size, light or dark theme and data saver. On desktop, Demo Guide and Under the Hood flank the phone preview. |

## How Reality Check handles evidence

A visitor records the amount paid, waiting time, requested documents and outcome. A reviewer checks the report before it can count. Janun looks for **five visible, non-demo reports** in the same service and area over 90 days, then checks the full history if needed. Below five, it withholds the statistics.

The **175 fictional stories** demonstrate the interface. They contribute zero real reports. A high total can include travel or assistance and cannot prove an improper charge. [See the full method](docs/REALITY_CHECK.md).

## Run this branch

Use Node.js 22.13+ and npm. For a fresh checkout of the default branch, run

```sh
git clone https://github.com/deepmitra2002/janun.git
cd janun
npm ci
npm run dev
```

Open the address printed by the development server. Run checks separately with `npm run typecheck`, `npm test` and `npm run build`. Check `npm run` for branch-specific scripts. Keep provider keys server-side.

| Location | Purpose |
|---|---|
| [src](src/) | Interface, routes and service logic |
| [public](public/) | Catalogue, branding and supporting files |
| [backend](backend/) | Python backend and research data |
| [tests](tests/) | Behaviour and regression checks |
| [docs](docs/) | Review guides and historical implementation notes |

The [v33 architecture notes](docs/V33_ARCHITECTURE.md) cover the hosted build, AI boundaries, database and deployment requirements.

## The Fantastic Five · “#1 or Nothing”

**International AI Builder Congress 2026** · Finalist · CivicSphere · Citizen First  
**Final** · 26 December 2026 · Daffodil International University, Ashulia Campus, Dhaka

| Member | Responsibilities | Participation |
|---|---|---|
| Sachin Sarker | Team Lead, AI/ML Engineer, Full-Stack Developer | In person |
| An Nafiew Islam | Domain Expert, Product/UX Designer | In person |
| Md. Marzan Sami | Product/UX Designer, Domain Expert | In person |
| Tammam Ibn Aman | Full-Stack Developer, AI/ML Engineer | In person |
| Deep Mitra | Full-Stack Developer, AI/ML Engineer | In person |
| Samin Sadman Matin | Domain Expert, Full-Stack Developer | Online · NRB |

**Mentor** · Amanur Rahman Khan, Lead Product Manager, Riseup Labs

## Scope and contributions

Janun is an independent guide. The issuing authority decides eligibility and accepts applications and payments. Check the current official notice before acting. Priorities include broader local office coverage, more reviewed reports and refreshed source dates.

For corrections, [open an issue](https://github.com/deepmitra2002/janun/issues) with the guide, exact claim, authority, date and public source. Keep personal documents, contact details and real report text out of issues. Credit goes to the agencies and institutions that publish the underlying material.

**License to be confirmed by team.**
