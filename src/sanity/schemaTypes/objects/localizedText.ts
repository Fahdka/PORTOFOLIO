import { defineField, defineType } from "sanity";

export const localizedText = defineType({
  name: "localizedText",
  title: "Localized Text (EN / ID)",
  type: "object",
  fields: [
    defineField({
      name: "en",
      title: "English (EN)",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "id",
      title: "Bahasa Indonesia (ID)",
      type: "text",
      rows: 4,
    }),
  ],
  options: {
    collapsible: false,
  },
});
