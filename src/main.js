import './style.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  BriefcaseBusiness,
  createIcons,
  Download,
  FolderKanban,
  GraduationCap,
  Languages,
  Link,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  UserRound,
  Wrench,
} from 'lucide'

gsap.registerPlugin(ScrollTrigger)

const app = document.querySelector('#app')
const dataElement = document.querySelector('#cv-data')

if (!app || !dataElement) {
  throw new Error('Impossible de trouver le conteneur du CV ou ses données.')
}

const cv = JSON.parse(dataElement.textContent)
const { ui, person } = cv
const skillCategories = [
  'Management et gestion de projet',
  'Marketing et communication',
  'Outils numériques',
  'Savoir-être',
]
const skillLevels = ['Notions', 'Intermédiaire', 'Avancé', 'Expert']

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[character]
  })

const safeHref = (value) => {
  const href = String(value ?? '').trim()
  return /^(https?:\/\/|mailto:|tel:)/i.test(href) ? href : ''
}

const photo = person.photo
const photoSrc = photo?.dataUrl && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(photo.dataUrl)
  ? photo.dataUrl
  : ''
const headerLayout = photoSrc
  ? 'grid grid-cols-[minmax(0,1fr)_6rem] items-center gap-3 md:grid-cols-[minmax(0,1fr)_15rem] md:gap-4 print:grid-cols-[minmax(0,1fr)_7rem] print:gap-3'
  : ''

const sectionIcons = {
  profil: 'user-round',
  experiences: 'briefcase-business',
  formation: 'graduation-cap',
  competences: 'wrench',
  langues: 'languages',
  projets: 'folder-kanban',
  contact: 'message-circle',
}

const iconForContact = (item) => {
  const label = String(item.label ?? '').toLocaleLowerCase('fr')
  const href = String(item.href ?? '').trim().toLowerCase()

  if (item.type === 'linkedin' || /linkedin\.com/i.test(href)) return 'linkedin'
  if (item.type === 'email') return 'mail'
  if (item.type === 'phone') return 'phone'
  if (item.type === 'location') return 'map-pin'
  if (href.startsWith('mailto:') || /\b(e-?mail|courriel)\b/.test(label)) return 'mail'
  if (href.startsWith('tel:') || /\b(téléphone|telephone|phone|mobile)\b/.test(label)) return 'phone'
  if (/\b(adresse|localisation|location)\b/.test(label)) return 'map-pin'
  return 'link'
}

const linkedinIcon = '<svg aria-hidden="true" class="size-4 shrink-0 text-gold" viewBox="0 0 24 24" fill="currentColor"><path d="M5.2 3.5a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2ZM3.5 9h3.4v11.5H3.5V9Zm5.6 0h3.3v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.3 4.3 5.2v6.6h-3.5v-5.8c0-1.4 0-3.2-2-3.2s-2.3 1.5-2.3 3.1v5.9H9.1V9Z"/></svg>'

const sectionLink = ({ id, label }) =>
  `<a class="shrink-0 rounded-full px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-ivory hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold" href="#${escapeHtml(id)}">${escapeHtml(label)}</a>`

const section = (id, heading, content) => `
  <section id="${escapeHtml(id)}" class="cv-section scroll-mt-28 border-b border-slate-200 py-10 sm:py-14">
    <h2 class="mb-6 flex items-center gap-3 text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
      <i data-lucide="${sectionIcons[id]}" class="size-5 shrink-0 text-gold sm:size-6" aria-hidden="true"></i>
      <span>${escapeHtml(heading)}</span>
    </h2>
    ${content}
  </section>
`

const experienceItems = cv.experiences
  .map(
    (item) => {
      const missions = String(item.description ?? '').split(/\r?\n/).map((mission) => mission.trim()).filter(Boolean)
      return `
      <li class="group relative rounded-r-lg border-l border-gold pb-7 pl-6 pr-3 transition duration-200 hover:bg-white hover:shadow-sm last:pb-0">
        <span class="absolute -left-1.5 top-2 size-3 rounded-full border-2 border-gold bg-white transition-colors group-hover:bg-gold" aria-hidden="true"></span>
        <div class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <h3 class="font-semibold text-navy">${escapeHtml(item.title)}</h3>
          ${item.period ? `<p class="w-fit rounded-full bg-ivory px-2.5 py-1 text-xs font-semibold text-gold">${escapeHtml(item.period)}</p>` : ''}
        </div>
        <p class="mt-1 text-sm text-slate-700"><span class="font-semibold text-navy">${escapeHtml(item.organization)}</span>${item.location ? ` <span class="font-medium text-slate-600">· ${escapeHtml(item.location)}</span>` : ''}</p>
        ${missions.length ? `<ul class="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-600">${missions.map((mission) => `<li>${escapeHtml(mission)}</li>`).join('')}</ul>` : ''}
      </li>
    `
    },
  )
  .join('')

const educationItems = cv.education
  .map(
    (item) => `
      <li class="group relative rounded-r-lg border-l border-gold pb-7 pl-6 pr-3 transition duration-200 hover:bg-white hover:shadow-sm last:pb-0">
        <span class="absolute -left-1.5 top-2 size-3 rounded-full border-2 border-gold bg-white transition-colors group-hover:bg-gold" aria-hidden="true"></span>
        <h3 class="font-semibold leading-relaxed text-navy">${escapeHtml(item.title)}</h3>
        <p class="mt-1 text-sm font-semibold text-navy">${escapeHtml(item.organization)}</p>
      </li>
    `,
  )
  .join('')

const inferSkillCategory = (name) => {
  const normalized = String(name ?? '').toLocaleLowerCase('fr')
  if (/travail en équipe|esprit d'équipe|collaboration|autonomie|rigueur|adaptabilité/.test(normalized)) return skillCategories[3]
  if (/analyse de données|outils? numériques?|excel|informatique|tableur/.test(normalized)) return skillCategories[2]
  if (/marketing|communication|réseaux sociaux/.test(normalized)) return skillCategories[1]
  return skillCategories[0]
}

const skillItems = skillCategories.map((category) => {
  const skills = cv.skills.filter((item) => (skillCategories.includes(item.category) ? item.category : inferSkillCategory(item.name)) === category)
  if (!skills.length) return ''

  const isSoftSkills = category === 'Savoir-être'
  const content = isSoftSkills
    ? `<ul class="flex flex-wrap gap-2">${skills.map((item) => `<li class="rounded-full border border-gold/60 bg-ivory px-3 py-1.5 text-sm font-medium text-navy">${escapeHtml(item.name)}</li>`).join('')}</ul>`
    : `<ul class="grid gap-2">${skills.map((item) => {
        const levelIndex = skillLevels.indexOf(item.level)
        const filledSegments = levelIndex + 1
        const levelLabel = item.level || 'Niveau non renseigné'
        return `
          <li class="rounded-lg border border-slate-200 bg-white p-3">
            <p class="font-medium text-navy">${escapeHtml(item.name)}</p>
            <div class="mt-2 flex items-center justify-between gap-3">
              <span class="text-xs text-slate-600">${escapeHtml(levelLabel)}</span>
              <span class="grid w-20 shrink-0 grid-cols-4 gap-1" role="img" aria-label="${escapeHtml(`${levelLabel} : ${filledSegments} sur 4`)}">
                ${skillLevels.map((_level, index) => `<span class="h-1.5 rounded-full ${index < filledSegments ? 'bg-gold' : 'bg-slate-200'}"></span>`).join('')}
              </span>
            </div>
          </li>`
      }).join('')}</ul>`

  return `
    <article class="skill-category min-w-0 border-l-2 border-gold pl-3">
      <h3 class="mb-2 text-sm font-semibold text-navy">${escapeHtml(category)}</h3>
      ${content}
    </article>`
}).join('')

const skillsContent = skillItems
  ? `<div class="grid gap-4 sm:grid-cols-2 print:grid-cols-2">${skillItems}</div>`
  : `<p class="text-slate-600">${escapeHtml(ui.unspecifiedLevel)}</p>`

const languageItems = cv.languages
  .map(
    (item) => `
      <li class="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <span class="font-medium text-navy">${escapeHtml(item.name)}</span>
        <span class="text-slate-600">${escapeHtml(item.level)}</span>
      </li>
    `,
  )
  .join('')

const projectItems = cv.projects.length
  ? `<ul class="grid gap-4 sm:grid-cols-2">${cv.projects
      .map(
        (project) => `
          <li class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 class="font-semibold text-navy">${escapeHtml(project.name)}</h3>
            ${project.description ? `<p class="mt-2 leading-relaxed text-slate-600">${escapeHtml(project.description)}</p>` : ''}
          </li>
        `,
      )
      .join('')}</ul>`
  : `<p class="text-slate-600">${escapeHtml(ui.emptyProjects)}</p>`

const contactInfo = cv.contactInfo ?? {}
const linkedin = person.linkedin ?? {}
const linkedinHref = safeHref(linkedin.url)
const typedContacts = [
  contactInfo.phone ? { type: 'phone', label: contactInfo.phone, href: `tel:${String(contactInfo.phone).replace(/[^\d+]/g, '')}` } : null,
  contactInfo.email ? { type: 'email', label: contactInfo.email, href: `mailto:${contactInfo.email}` } : null,
  linkedinHref ? { type: 'linkedin', label: linkedin.name || person.name, href: linkedinHref } : null,
  contactInfo.location ? { type: 'location', label: contactInfo.location, href: '' } : null,
].filter(Boolean)
const allContacts = [...typedContacts, ...cv.contact]
const contactItems = allContacts.length
  ? `<ul class="flex flex-wrap gap-3">${allContacts
      .map((item) => {
        const href = safeHref(item.href)
        const iconName = iconForContact(item)
        const icon = iconName === 'linkedin' ? linkedinIcon : `<i data-lucide="${iconName}" class="size-4 shrink-0 text-gold" aria-hidden="true"></i>`
        return href
          ? `<li><a class="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 font-medium text-navy underline decoration-gold underline-offset-4 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold" href="${escapeHtml(href)}">${icon}${escapeHtml(item.label)}</a></li>`
          : `<li><span class="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-800">${icon}${escapeHtml(item.label)}</span></li>`
      })
      .join('')}</ul>`
  : `<p class="text-slate-600">${escapeHtml(ui.emptyContact)}</p>`

const personalLinks = [
  ...(linkedinHref ? [{
    label: linkedin.name || person.name,
    href: linkedinHref,
    icon: linkedinIcon,
    linkedin: true,
  }] : []),
  ...person.links.map((link) => ({ ...link, icon: '', linkedin: false })),
].map((link) => {
      const href = safeHref(link.href)
      return href
        ? `<a class="inline-flex items-center gap-2 font-medium text-navy underline decoration-gold underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold" href="${escapeHtml(href)}" target="_blank" rel="noreferrer">${link.icon}${escapeHtml(link.label)}</a>`
        : `<span class="text-slate-700">${escapeHtml(link.label)}</span>`
    }).join('')

app.innerHTML = `
  <a class="sr-only fixed left-4 top-4 z-50 rounded-lg bg-white px-4 py-3 font-semibold text-navy shadow-lg focus:not-sr-only focus:outline-2 focus:outline-offset-2 focus:outline-gold" href="#contenu">${escapeHtml(ui.skipLink)}</a>
  <nav class="fixed inset-x-0 top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur print:hidden" aria-label="${escapeHtml(ui.navigation)}">
    <div class="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
      <div class="flex min-w-0 flex-1 gap-1 overflow-x-auto">
        ${ui.sections.map(sectionLink).join('')}
      </div>
      <button class="shrink-0 rounded-lg bg-navy px-3 py-2 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:px-4" type="button" id="print-cv">${escapeHtml(ui.print)}</button>
    </div>
  </nav>

  <main id="contenu" class="mx-auto max-w-5xl px-5 pb-20 pt-24 sm:px-8 sm:pt-28">
    <header class="border-b border-slate-200 pb-10 pt-5 sm:pb-14">
      <div class="${headerLayout}">
        <div class="min-w-0">
          <p class="cv-hero-reveal mb-3 border-l-2 border-gold pl-3 text-sm font-semibold uppercase tracking-[0.16em] text-navy">${escapeHtml(person.title)}</p>
          <h1 class="cv-hero-reveal max-w-3xl text-3xl font-bold leading-tight tracking-tight text-navy sm:text-6xl">${escapeHtml(person.name)}</h1>
          <p class="cv-hero-reveal cv-hero-summary mt-4 max-w-2xl text-base leading-relaxed text-slate-700 sm:mt-5 sm:text-xl">${escapeHtml(person.summary)}</p>
        </div>
        ${photoSrc ? `<img class="cv-hero-reveal cv-header-photo size-24 shrink-0 rounded-xl border border-gold object-cover shadow-sm md:size-60 print:size-28" src="${photoSrc}" alt="${escapeHtml(photo.alt || person.name)}" />` : ''}
      </div>
      <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 print:mt-0">
        <a class="inline-flex items-center gap-2 rounded-lg bg-navy px-5 py-3 font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold print:hidden" href="#contact">
          ${escapeHtml(ui.contactLink)}
          <svg aria-hidden="true" class="size-4" viewBox="0 0 16 16" fill="none"><path d="M3 8h10m-4-4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </a>
        <button class="inline-flex items-center gap-2 rounded-lg border border-gold bg-white px-4 py-3 font-semibold text-navy transition hover:bg-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold print:hidden" type="button" id="print-cv-header">
          <i data-lucide="download" class="size-4 shrink-0 text-gold" aria-hidden="true"></i>
          <span>Télécharger le CV en PDF</span>
        </button>
        ${personalLinks}
      </div>
    </header>

    ${section('profil', ui.profileHeading, `<p class="max-w-3xl text-lg leading-relaxed text-slate-700">${escapeHtml(person.summary)}</p>`)}
    ${section('experiences', ui.experienceHeading, `<ol class="max-w-3xl">${experienceItems}</ol>`)}
    ${section('formation', ui.educationHeading, `<ol class="max-w-3xl">${educationItems}</ol>`)}
    ${section('competences', ui.skillsHeading, skillsContent)}
    ${section('langues', ui.languagesHeading, `<ul class="grid gap-3 sm:grid-cols-2">${languageItems}</ul>`)}
    ${section('projets', ui.projectsHeading, projectItems)}
    ${section('contact', ui.contactHeading, contactItems)}

    <footer class="pt-8 text-sm text-slate-500">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p>${escapeHtml(person.name)} · ${escapeHtml(ui.footer)}</p>
        <a class="font-medium text-navy underline decoration-gold underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold" href="./mentions-legales.html">${escapeHtml(ui.legalLink)}</a>
      </div>
    </footer>
  </main>
`

createIcons({
  icons: {
    BriefcaseBusiness,
    Download,
    FolderKanban,
    GraduationCap,
    Languages,
    Link,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    UserRound,
    Wrench,
  },
})

document.title = cv.pageTitle
document.querySelector('meta[name="description"]').content = cv.pageDescription
document.querySelectorAll('#print-cv, #print-cv-header').forEach((button) => {
  button.addEventListener('click', () => window.print())
})

const animationMedia = gsap.matchMedia()

animationMedia.add('screen and (prefers-reduced-motion: no-preference)', () => {
  gsap.from('.cv-hero-reveal', {
    autoAlpha: 0,
    y: 12,
    duration: 0.45,
    stagger: 0.08,
    ease: 'power2.out',
  })

  gsap.utils.toArray('.cv-section').forEach((sectionElement) => {
    gsap.from(sectionElement, {
      autoAlpha: 0,
      y: 14,
      duration: 0.45,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: sectionElement,
        start: 'top 90%',
        once: true,
      },
    })
  })
})
