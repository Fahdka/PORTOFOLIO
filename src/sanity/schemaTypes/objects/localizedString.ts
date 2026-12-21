import { defineField, defineType } from "sanity";

export const localizedString = defineType({
  name: "localizedString",
  title: "Localized String (EN / ID)",
  type: "object",
  fields: [
    defineField({
      name: "en",
      title: "English (EN)",
      type: "string",
    }),
    defineField({
      name: "id",
      title: "Bahasa Indonesia (ID)",
      type: "string",
    }),
  ],
  options: {
    collapsible: false,
    columns: 2,
  },
});
