import type { StructureResolver } from "sanity/structure";

export const SINGLETON_TYPES = new Set<string>(["siteSettings"]);

const EXPLICIT_LIST_TYPES = new Set<string>([
  "siteSettings",
  "project",
  "experience",
  "certification",
  "post",
  "category",
]);

export const structure: StructureResolver = (S) =>
  S.list()
    .title("fahdka.my.id Content")
    .items([
      S.listItem()
        .title("Site Settings")
        .id("siteSettings")
        .child(
          S.document()
            .schemaType("siteSettings")
            .documentId("siteSettings")
            .title("Site Settings")
        ),
      S.divider(),
      S.documentTypeListItem("project").title("Projects (Case Studies)"),
      S.documentTypeListItem("experience").title("Experiences & Education"),
      S.documentTypeListItem("certification").title("Certifications"),
      S.divider(),
      S.documentTypeListItem("post").title("Blog Posts"),
      S.documentTypeListItem("category").title("Blog Categories"),
      ...S.documentTypeListItems().filter((item) => {
        const id = item.getId();
        return id ? !EXPLICIT_LIST_TYPES.has(id) : true;
      }),
    ]);
