import { defineQuery } from "next-sanity";

export const SITE_SETTINGS_QUERY = defineQuery(`
  *[_type == "siteSettings" && _id == "siteSettings"][0]{
    ownerName,
    monogram,
    location,
    availabilityStatus,
    isAvailable,
    heroHeadline,
    heroBadge,
    heroSubheadline,
    aboutBio,
    statusHighlights,
    profileImage,
    publicEmail,
    showPublicEmail,
    whatsappDefaultMessage,
    showWhatsappButton,
    socialLinks,
    "cvFileIdUrl": cvFileId.asset->url,
    "cvFileEnUrl": cvFileEn.asset->url,
    showCvButton,
    cvPlaceholderNote,
    skillGroups
  }
`);

export const PROJECTS_QUERY = defineQuery(`
  *[_type == "project"] | order(order asc, year desc){
    _id,
    indexNumber,
    "slug": slug.current,
    title,
    shortTitle,
    tagline,
    featured,
    order,
    year,
    role,
    teamContext,
    deploymentStatus,
    deploymentNote,
    liveUrl,
    repoUrl,
    isPrivateRepo,
    coverImage,
    gallery,
    techStack,
    metrics,
    problem,
    solution,
    solutionSurfaces,
    architectureDecisions,
    outcomes,
    previewDiagram
  }
`);

export const PROJECT_BY_SLUG_QUERY = defineQuery(`
  *[_type == "project" && slug.current == $slug][0]{
    _id,
    indexNumber,
    "slug": slug.current,
    title,
    shortTitle,
    tagline,
    featured,
    order,
    year,
    role,
    teamContext,
    deploymentStatus,
    deploymentNote,
    liveUrl,
    repoUrl,
    isPrivateRepo,
    coverImage,
    gallery,
    techStack,
    metrics,
    problem,
    solution,
    solutionSurfaces,
    architectureDecisions,
    outcomes,
    previewDiagram
  }
`);

export const EXPERIENCES_QUERY = defineQuery(`
  *[_type == "experience"] | order(order asc){
    _id,
    category,
    title,
    organization,
    location,
    startDate,
    endDate,
    periodLabel,
    isCurrent,
    highlights,
    order
  }
`);

export const CERTIFICATIONS_QUERY = defineQuery(`
  *[_type == "certification"] | order(order asc){
    _id,
    title,
    issuer,
    category,
    issueDate,
    expiryDate,
    summary,
    certificateImage,
    credentialUrl,
    credentialId,
    featured,
    order
  }
`);
