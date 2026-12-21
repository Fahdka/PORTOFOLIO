import { defineArrayMember, defineField, defineType } from "sanity";

export const experience = defineType({
  name: "experience",
  title: "Experience & Education",
  type: "document",
  fields: [
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Work & Internship", value: "work" },
          { title: "Campus Organization / Leadership", value: "organization" },
          { title: "Education", value: "education" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "title",
      title: "Role / Degree Title",
      type: "localizedString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "organization",
      title: "Organization / Institution",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "string",
    }),
    defineField({
      name: "startDate",
      title: "Start Date (YYYY-MM or YYYY)",
      type: "string",
      description: 'Example: "2026-05" or "2025"',
    }),
    defineField({
      name: "endDate",
      title: "End Date (leave blank if current)",
      type: "string",
      description: 'Example: "2025-04" or "2025"',
    }),
    defineField({
      name: "periodLabel",
      title: "Custom Period Label (optional override)",
      type: "localizedString",
      description: 'Example EN: "Active Member" / ID: "Anggota Aktif"',
    }),
    defineField({
      name: "isCurrent",
      title: "Currently Active?",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "highlights",
      title: "Highlights (max 3–4 concise points)",
      type: "array",
      of: [defineArrayMember({ type: "localizedString" })],
      validation: (rule) => rule.max(5),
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
      subtitle: "organization",
      category: "category",
    },
    prepare({ title, subtitle, category }) {
      return {
        title: title || "Untitled Experience",
        subtitle: `${category || "entry"} · ${subtitle || ""}`,
      };
    },
  },
});
