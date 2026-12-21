import { defineField, defineType } from "sanity";

export const codeBlock = defineType({
  name: "codeBlock",
  title: "Code Block",
  type: "object",
  fields: [
    defineField({
      name: "language",
      title: "Language",
      type: "string",
      initialValue: "typescript",
      options: {
        list: [
          { title: "TypeScript", value: "typescript" },
          { title: "TSX", value: "tsx" },
          { title: "JavaScript", value: "javascript" },
          { title: "JSX", value: "jsx" },
          { title: "Bash / Shell", value: "bash" },
          { title: "SQL", value: "sql" },
          { title: "GraphQL", value: "graphql" },
          { title: "JSON", value: "json" },
          { title: "YAML", value: "yaml" },
          { title: "CSS", value: "css" },
          { title: "HTML", value: "html" },
          { title: "Python", value: "python" },
          { title: "Plain Text", value: "text" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "filename",
      title: "Filename (optional)",
      type: "string",
      description: "Example: src/app/api/revalidate/route.ts",
    }),
    defineField({
      name: "code",
      title: "Code",
      type: "text",
      rows: 12,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {
      language: "language",
      filename: "filename",
      code: "code",
    },
    prepare({ language, filename, code }) {
      const firstLine =
        typeof code === "string" ? code.split("\n")[0]?.slice(0, 48) : "";
      return {
        title: filename || `Code (${language || "text"})`,
        subtitle: firstLine || language || "codeBlock",
      };
    },
  },
});
