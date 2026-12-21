import { defineField, defineType } from "sanity";

export const certification = defineType({
  name: "certification",
  title: "Certification & Coursework",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "localizedString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "issuer",
      title: "Issuer",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Web Engineering", value: "web_engineering" },
          { title: "AI & ML", value: "ai_ml" },
          { title: "Cloud & DevOps", value: "cloud_devops" },
          { title: "Language & General", value: "language_general" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "issueDate",
      title: "Issue Date",
      type: "string",
      description: 'Example: "Apr 2026" or "Digital Certificate"',
    }),
    defineField({
      name: "expiryDate",
      title: "Expiry Date (optional)",
      type: "string",
    }),
    defineField({
      name: "summary",
      title: "Summary",
      type: "localizedText",
    }),
    defineField({
      name: "certificateImage",
      title: "Certificate Image (Lightbox Preview)",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt Text",
          type: "localizedString",
        }),
      ],
    }),
    defineField({
      name: "credentialUrl",
      title: "Credential Verification URL",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "credentialId",
      title: "Credential ID",
      type: "string",
    }),
    defineField({
      name: "featured",
      title: "Featured on Home Page?",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      initialValue: 1,
    }),
  ],
  orderings: [
    {
      title: "Display Order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: {
      title: "title.en",
      subtitle: "issuer",
      media: "certificateImage",
    },
  },
});
