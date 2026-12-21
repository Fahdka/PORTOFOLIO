import type { SchemaTypeDefinition } from "sanity";
import { category } from "./documents/category";
import { certification } from "./documents/certification";
import { experience } from "./documents/experience";
import { post } from "./documents/post";
import { project } from "./documents/project";
import { siteSettings } from "./documents/siteSettings";
import { blockContent } from "./objects/blockContent";
import { codeBlock } from "./objects/codeBlock";
import { localizedBlockContent } from "./objects/localizedBlockContent";
import { localizedString } from "./objects/localizedString";
import { localizedText } from "./objects/localizedText";
import { skillGroup } from "./objects/skillGroup";

export const schemaTypes: SchemaTypeDefinition[] = [
  // Reusable objects
  localizedString,
  localizedText,
  codeBlock,
  blockContent,
  localizedBlockContent,
  skillGroup,
  // Singleton & document schemas
  siteSettings,
  project,
  experience,
  certification,
  category,
  post,
];
