import { defineField, defineType } from "sanity";

export const category = defineType({
  name: "category",
  title: "Blog Category",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "localizedString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "title.en",
        maxLength: 96,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "localizedText",
    }),
    defineField({
      name: "accentColor",
      title: "Accent Color",
      type: "string",
      options: {
        list: [
          { title: "Gemini Blue", value: "blue" },
          { title: "Luminous Gold", value: "gold" },
          { title: "Neutral", value: "neutral" },
        ],
        layout: "radio",
      },
      initialValue: "blue",
    }),
  ],
  preview: {
    select: {
      title: "title.en",
      subtitle: "slug.current",
    },
  },
});
