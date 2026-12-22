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
    downloads[]{
      _key,
      label,
      kind,
      platform,
      version,
      fileSize,
      externalUrl,
      "fileUrl": file.asset->url,
      sha256
    },
    showcaseItems[]{
      _key,
      _type,
      title,
      alt,
      caption,
      image,
      videoUrl,
      "videoFileUrl": videoFile.asset->url,
      poster,
      audioUrl,
      "audioFileUrl": audioFile.asset->url,
      figmaUrl
    },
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
    downloads[]{
      _key,
      label,
      kind,
      platform,
      version,
      fileSize,
      externalUrl,
      "fileUrl": file.asset->url,
      sha256
    },
    showcaseItems[]{
      _key,
      _type,
      title,
      alt,
      caption,
      image,
      videoUrl,
      "videoFileUrl": videoFile.asset->url,
      poster,
      audioUrl,
      "audioFileUrl": audioFile.asset->url,
      figmaUrl
    },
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

export const BLOG_CATEGORIES_QUERY = defineQuery(`
  *[_type == "category"] | order(title.en asc){
    _id,
    "slug": slug.current,
    title,
    description,
    accentColor
  }
`);

export const POSTS_QUERY = defineQuery(`
  *[_type == "post" && status == "published"] | order(featured desc, publishedAt desc){
    _id,
    "slug": slug.current,
    title,
    status,
    featured,
    publishedAt,
    tags,
    coverImage,
    excerpt,
    body{
      en[]{
        ...,
        "imageUrl": select(_type == "image" => asset->url),
        "imageDimensions": select(_type == "image" => asset->metadata.dimensions)
      },
      id[]{
        ...,
        "imageUrl": select(_type == "image" => asset->url),
        "imageDimensions": select(_type == "image" => asset->metadata.dimensions)
      }
    },
    category->{
      _id,
      "slug": slug.current,
      title,
      description,
      accentColor
    }
  }
`);

export const POST_BY_SLUG_QUERY = defineQuery(`
  *[_type == "post" && status == "published" && slug.current == $slug][0]{
    _id,
    "slug": slug.current,
    title,
    status,
    featured,
    publishedAt,
    tags,
    coverImage,
    excerpt,
    body{
      en[]{
        ...,
        "imageUrl": select(_type == "image" => asset->url),
        "imageDimensions": select(_type == "image" => asset->metadata.dimensions)
      },
      id[]{
        ...,
        "imageUrl": select(_type == "image" => asset->url),
        "imageDimensions": select(_type == "image" => asset->metadata.dimensions)
      }
    },
    category->{
      _id,
      "slug": slug.current,
      title,
      description,
      accentColor
    }
  }
`);
