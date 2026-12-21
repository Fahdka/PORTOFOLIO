import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import {
  sanityApiVersion,
  sanityDataset,
  sanityProjectId,
} from "./src/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";
import { SINGLETON_TYPES, structure } from "./src/sanity/structure";

const SINGLETON_DISABLED_ACTIONS = new Set(["delete", "duplicate"]);

export default defineConfig({
  name: "fahdka-studio",
  title: "fahdka.my.id Studio",
  basePath: "/studio",
  projectId: sanityProjectId || "unconfigured",
  dataset: sanityDataset,
  schema: {
    types: schemaTypes,
  },
  plugins: [
    structureTool({ structure }),
    visionTool({ defaultApiVersion: sanityApiVersion }),
  ],
  document: {
    newDocumentOptions: (prev, { creationContext }) => {
      if (creationContext.type === "global") {
        return prev.filter(
          (templateItem) => !SINGLETON_TYPES.has(templateItem.templateId)
        );
      }
      return prev;
    },
    actions: (prev, context) => {
      if (SINGLETON_TYPES.has(context.schemaType)) {
        return prev.filter(
          (action) =>
            !action.action || !SINGLETON_DISABLED_ACTIONS.has(action.action)
        );
      }
      return prev;
    },
  },
});
