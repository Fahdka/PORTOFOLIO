import { defineArrayMember, defineField, defineType } from "sanity";

export const skillGroup = defineType({
  name: "skillGroup",
  title: "Skill Group",
  type: "object",
  fields: [
    defineField({
      name: "tier",
      title: "Tier",
      type: "string",
      options: {
        list: [
          { title: "Core Stack (Production Ready)", value: "core" },
          { title: "Familiar / Exploring", value: "exploring" },
        ],
        layout: "radio",
      },
      initialValue: "core",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "domain",
      title: "Domain",
      type: "string",
      options: {
        list: [
          { title: "Frontend", value: "frontend" },
          { title: "Backend & API", value: "backend" },
          { title: "Database & Tools", value: "database" },
          { title: "Infra & Auth", value: "infra" },
          { title: "Modern Web & Motion", value: "modern_web" },
          { title: "AI, Cloud & Others", value: "ai_cloud" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "label",
      title: "Label",
      type: "localizedString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "items",
      title: "Skills / Technologies",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {
      titleEn: "label.en",
      tier: "tier",
      items: "items",
    },
    prepare({ titleEn, tier, items }) {
      const count = Array.isArray(items) ? items.length : 0;
      return {
        title: titleEn || "Untitled Skill Group",
        subtitle: `${tier === "core" ? "Core" : "Exploring"} · ${count} items`,
      };
    },
  },
});
