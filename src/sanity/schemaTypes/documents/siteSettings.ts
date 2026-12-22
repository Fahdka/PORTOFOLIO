import { defineArrayMember, defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  groups: [
    { name: "identity", title: "Identity & Hero", default: true },
    { name: "about", title: "About & Profile" },
    { name: "contact", title: "Contact & Socials" },
    { name: "cv", title: "Resume / CV PDF" },
    { name: "skills", title: "Tech Stack" },
  ],
  fields: [
    defineField({
      name: "ownerName",
      title: "Owner Name",
      type: "string",
      group: "identity",
      initialValue: "Fahd Khalaf Raissa",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "monogram",
      title: "Monogram",
      type: "string",
      group: "identity",
      description:
        "Locked to “FK” in code (src/data/profile.ts) — this value is not rendered on the site.",
      initialValue: "FK",
      validation: (rule) => rule.max(3),
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "localizedString",
      group: "identity",
    }),
    defineField({
      name: "availabilityStatus",
      title: "Availability Status",
      type: "localizedString",
      group: "identity",
      description: 'Example EN: "Available for Projects & Internships"',
    }),
    defineField({
      name: "isAvailable",
      title: "Currently Available?",
      type: "boolean",
      group: "identity",
      initialValue: true,
      description: "Controls green (available) vs amber (busy) dot in Navbar.",
    }),
    defineField({
      name: "heroHeadline",
      title: "Hero Headline",
      type: "string",
      group: "identity",
      initialValue: "FAHD KHALAF RAISSA",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "heroBadge",
      title: "Hero Role Badge",
      type: "localizedString",
      group: "identity",
    }),
    defineField({
      name: "heroSubheadline",
      title: "Hero Subheadline",
      type: "localizedText",
      group: "identity",
    }),
    defineField({
      name: "aboutBio",
      title: "About Bio",
      type: "localizedBlockContent",
      group: "about",
    }),
    defineField({
      name: "statusHighlights",
      title: "Status Highlights",
      type: "array",
      group: "about",
      of: [defineArrayMember({ type: "localizedString" })],
    }),
    defineField({
      name: "profileImage",
      title: "Profile Image (optional)",
      type: "image",
      group: "about",
      options: { hotspot: true },
      description: "Falls back cleanly to the FK monogram when empty.",
      fields: [
        defineField({
          name: "alt",
          title: "Alt Text",
          type: "localizedString",
        }),
      ],
    }),
    defineField({
      name: "publicEmail",
      title: "Public Copy-Email Address",
      type: "string",
      group: "contact",
      description:
        "Used for the Copy Email button (assembled client-side). Never put secret SMTP credentials here.",
      validation: (rule) => rule.email(),
    }),
    defineField({
      name: "showPublicEmail",
      title: "Show Copy Email Button?",
      type: "boolean",
      group: "contact",
      initialValue: true,
    }),
    defineField({
      name: "whatsappDefaultMessage",
      title: "WhatsApp Default Greeting",
      type: "localizedString",
      group: "contact",
      description:
        "Actual WhatsApp phone number stays strictly in server env WHATSAPP_NUMBER.",
    }),
    defineField({
      name: "showWhatsappButton",
      title: "Show WhatsApp Button?",
      type: "boolean",
      group: "contact",
      initialValue: true,
    }),
    defineField({
      name: "socialLinks",
      title: "Social Links",
      type: "array",
      group: "contact",
      of: [
        defineArrayMember({
          type: "object",
          name: "socialLink",
          fields: [
            defineField({
              name: "platform",
              title: "Platform",
              type: "string",
              options: {
                list: [
                  { title: "GitHub", value: "github" },
                  { title: "LinkedIn", value: "linkedin" },
                  { title: "Instagram", value: "instagram" },
                  { title: "X (Twitter)", value: "x" },
                  { title: "Other", value: "other" },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "handle",
              title: "Handle",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "url",
              title: "URL",
              type: "url",
              validation: (rule) =>
                rule.required().uri({ scheme: ["http", "https"] }),
            }),
            defineField({
              name: "priority",
              title: "Priority",
              type: "string",
              options: {
                list: [
                  { title: "Primary", value: "primary" },
                  { title: "Secondary", value: "secondary" },
                ],
                layout: "radio",
              },
              initialValue: "primary",
            }),
          ],
          preview: {
            select: {
              title: "label",
              subtitle: "handle",
            },
          },
        }),
      ],
    }),
    defineField({
      name: "cvFileId",
      title: "CV PDF — Bahasa Indonesia",
      type: "file",
      group: "cv",
      description:
        "Public Sanity CDN asset — upload ONLY a redacted CV (no personal phone number or home address), or leave empty so visitors use the verified Request Full CV flow.",
      options: { accept: ".pdf" },
    }),
    defineField({
      name: "cvFileEn",
      title: "CV PDF — English",
      type: "file",
      group: "cv",
      description:
        "Public Sanity CDN asset — upload ONLY a redacted CV (no personal phone number or home address), or leave empty so visitors use the verified Request Full CV flow.",
      options: { accept: ".pdf" },
    }),
    defineField({
      name: "showCvButton",
      title: "Show CV Button / Card?",
      type: "boolean",
      group: "cv",
      initialValue: true,
    }),
    defineField({
      name: "cvPlaceholderNote",
      title: "CV Placeholder Note (when PDF not uploaded yet)",
      type: "localizedString",
      group: "cv",
    }),
    defineField({
      name: "skillGroups",
      title: "Honest Engineering Skill Groups",
      type: "array",
      group: "skills",
      of: [defineArrayMember({ type: "skillGroup" })],
    }),
  ],
  preview: {
    select: {
      title: "ownerName",
      subtitle: "heroBadge.en",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "Site Settings",
        subtitle: subtitle || "Global configuration singleton",
      };
    },
  },
});
