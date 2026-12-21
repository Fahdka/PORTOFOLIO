import { defineField, defineType } from "sanity";

export const localizedBlockContent = defineType({
  name: "localizedBlockContent",
  title: "Localized Rich Content (EN / ID)",
  type: "object",
  fields: [
    defineField({
      name: "en",
      title: "English (EN)",
      type: "blockContent",
    }),
    defineField({
      name: "id",
      title: "Bahasa Indonesia (ID)",
      type: "blockContent",
    }),
  ],
  options: {
    collapsible: true,
    collapsed: false,
  },
});
