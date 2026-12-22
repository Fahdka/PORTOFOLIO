import { defineArrayMember, defineField, defineType } from "sanity";

export const project = defineType({
  name: "project",
  title: "Project (Case Study)",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "localizedString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "shortTitle",
      title: "Short Display Title (optional)",
      type: "localizedString",
      description: "Uppercase compact title for Hero stage cards.",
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
      name: "indexNumber",
      title: "Index Number",
      type: "string",
      description: 'Example: "01", "02"',
    }),
    defineField({
      name: "tagline",
      title: "Tagline",
      type: "localizedString",
    }),
    defineField({
      name: "featured",
      title: "Featured on Hero Stage?",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      initialValue: 1,
    }),
    defineField({
      name: "year",
      title: "Year",
      type: "string",
    }),
    defineField({
      name: "role",
      title: "Role",
      type: "localizedString",
    }),
    defineField({
      name: "teamContext",
      title: "Team Context",
      type: "localizedString",
      description: 'Example: "Team of 5" or "Solo Project"',
    }),
    defineField({
      name: "deploymentStatus",
      title: "Deployment Status",
      type: "string",
      options: {
        list: [
          { title: "Live", value: "live" },
          { title: "Maintenance (Demo on Request)", value: "maintenance" },
          { title: "Demo on Request", value: "demo_on_request" },
          { title: "Internal System", value: "internal" },
        ],
      },
      initialValue: "live",
    }),
    defineField({
      name: "deploymentNote",
      title: "Deployment Note (optional)",
      type: "localizedText",
    }),
    defineField({
      name: "liveUrl",
      title: "Live URL",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "repoUrl",
      title: "Repository URL",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "isPrivateRepo",
      title: "Is Repository Private?",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "coverImage",
      title: "Cover Image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt Text",
          type: "localizedString",
        }),
      ],
    }),
    defineField({
      name: "gallery",
      title: "Production Screenshots Gallery (Legacy)",
      description:
        "Legacy image array kept for backward compatibility. Prefer Showcase Items below for rich media.",
      type: "array",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Alt Text",
              type: "localizedString",
            }),
            defineField({
              name: "caption",
              title: "Caption",
              type: "localizedString",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "downloads",
      title: "App Releases & Downloads",
      description:
        "Optional release links (APK, Desktop app, archive, or docs). For files >15 MB, prefer External URL (GitHub Releases, Play Store, Drive) to conserve Sanity bandwidth.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "projectDownload",
          title: "Download / Release Item",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "localizedString",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "kind",
              title: "Kind",
              type: "string",
              options: {
                list: [
                  { title: "Android APK", value: "apk" },
                  { title: "Desktop App", value: "desktop" },
                  { title: "Web App", value: "web" },
                  { title: "Archive (ZIP/TAR)", value: "archive" },
                  { title: "Document (PDF)", value: "document" },
                ],
              },
              initialValue: "archive",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "platform",
              title: "Platform (optional)",
              type: "string",
              description: 'Example: "Android 10+", "Windows x64", "Web"',
            }),
            defineField({
              name: "version",
              title: "Version (optional)",
              type: "string",
              description: 'Example: "v1.8.1"',
            }),
            defineField({
              name: "fileSize",
              title: "File Size (optional)",
              type: "string",
              description: 'Example: "24 MB"',
            }),
            defineField({
              name: "externalUrl",
              title: "External URL (Recommended for >15 MB)",
              type: "url",
              description:
                "GitHub Releases, Google Play, or Google Drive URL (http/https only).",
              validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
            }),
            defineField({
              name: "file",
              title: "Sanity File Upload (Optional, small files only)",
              type: "file",
            }),
            defineField({
              name: "sha256",
              title: "SHA-256 Checksum (optional)",
              type: "string",
            }),
          ],
          preview: {
            select: {
              title: "label.en",
              kind: "kind",
              version: "version",
            },
            prepare({ title, kind, version }) {
              return {
                title: title || "Download Item",
                subtitle: [kind, version].filter(Boolean).join(" · "),
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "showcaseItems",
      title: "Modular Multimedia Showcase",
      description:
        "Add gallery images, video walkthroughs, audio explainers, or interactive Figma prototypes.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "galleryImage",
          title: "Gallery Image",
          fields: [
            defineField({
              name: "image",
              title: "Image",
              type: "image",
              options: { hotspot: true },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "alt",
              title: "Alt Text",
              type: "localizedString",
            }),
            defineField({
              name: "caption",
              title: "Caption",
              type: "localizedString",
            }),
          ],
          preview: {
            select: {
              title: "caption.en",
              subtitle: "alt.en",
              media: "image",
            },
            prepare({ title, subtitle, media }) {
              return {
                title: title || subtitle || "Gallery Image",
                subtitle: "Image",
                media,
              };
            },
          },
        }),
        defineArrayMember({
          type: "object",
          name: "videoShowcase",
          title: "Video Showcase",
          fields: [
            defineField({
              name: "title",
              title: "Title",
              type: "localizedString",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "caption",
              title: "Caption (optional)",
              type: "localizedString",
            }),
            defineField({
              name: "videoUrl",
              title: "Video URL (YouTube / Vimeo / Loom / MP4)",
              type: "url",
              validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
            }),
            defineField({
              name: "videoFile",
              title: "Uploaded Video File (optional)",
              type: "file",
              options: { accept: "video/*" },
            }),
            defineField({
              name: "poster",
              title: "Poster Image (optional)",
              type: "image",
              options: { hotspot: true },
            }),
          ],
          preview: {
            select: {
              title: "title.en",
              subtitle: "videoUrl",
              media: "poster",
            },
            prepare({ title, subtitle, media }) {
              return {
                title: title || "Video Showcase",
                subtitle: subtitle || "Uploaded video",
                media,
              };
            },
          },
        }),
        defineArrayMember({
          type: "object",
          name: "audioShowcase",
          title: "Audio Showcase",
          fields: [
            defineField({
              name: "title",
              title: "Title",
              type: "localizedString",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "caption",
              title: "Caption (optional)",
              type: "localizedString",
            }),
            defineField({
              name: "audioFile",
              title: "Uploaded Audio File",
              type: "file",
              options: { accept: "audio/*" },
            }),
            defineField({
              name: "audioUrl",
              title: "External Audio URL (optional)",
              type: "url",
              validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
            }),
          ],
          preview: {
            select: {
              title: "title.en",
              subtitle: "caption.en",
            },
            prepare({ title, subtitle }) {
              return {
                title: title || "Audio Showcase",
                subtitle: subtitle || "Audio player",
              };
            },
          },
        }),
        defineArrayMember({
          type: "object",
          name: "figmaEmbed",
          title: "Figma Interactive Prototype",
          fields: [
            defineField({
              name: "title",
              title: "Title",
              type: "localizedString",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "caption",
              title: "Caption (optional)",
              type: "localizedString",
            }),
            defineField({
              name: "figmaUrl",
              title: "Figma Share URL",
              type: "url",
              validation: (rule) =>
                rule.required().uri({ scheme: ["http", "https"] }),
            }),
          ],
          preview: {
            select: {
              title: "title.en",
              subtitle: "figmaUrl",
            },
            prepare({ title, subtitle }) {
              return {
                title: title || "Figma Prototype",
                subtitle: subtitle || "Figma Embed",
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "techStack",
      title: "Tech Stack",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "metrics",
      title: "Verified Metrics",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "projectMetric",
          fields: [
            defineField({
              name: "value",
              title: "Metric Value",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "label",
              title: "Label",
              type: "localizedString",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "detail",
              title: "Detail (optional)",
              type: "localizedString",
            }),
          ],
          preview: {
            select: {
              title: "value",
              subtitle: "label.en",
            },
          },
        }),
      ],
    }),
    defineField({
      name: "problem",
      title: "01 // Problem & Context",
      type: "localizedBlockContent",
    }),
    defineField({
      name: "solution",
      title: "02 // Solution Overview",
      type: "localizedBlockContent",
    }),
    defineField({
      name: "solutionSurfaces",
      title: "Solution Surfaces (Two-Sided Cards)",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "solutionSurface",
          fields: [
            defineField({
              name: "badge",
              title: "Badge",
              type: "localizedString",
            }),
            defineField({
              name: "title",
              title: "Title",
              type: "localizedString",
            }),
            defineField({
              name: "summary",
              title: "Summary",
              type: "localizedText",
            }),
            defineField({
              name: "highlights",
              title: "Highlights",
              type: "array",
              of: [defineArrayMember({ type: "localizedString" })],
            }),
          ],
          preview: {
            select: {
              title: "title.en",
              subtitle: "badge.en",
            },
          },
        }),
      ],
    }),
    defineField({
      name: "architectureDecisions",
      title: "03 // Key Engineering Decisions",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "architectureDecision",
          fields: [
            defineField({
              name: "title",
              title: "Decision Title",
              type: "localizedString",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "description",
              title: "Description",
              type: "localizedText",
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "title.en",
            },
          },
        }),
      ],
    }),
    defineField({
      name: "outcomes",
      title: "04 // Verified Outcomes",
      type: "localizedBlockContent",
    }),
    defineField({
      name: "previewDiagram",
      title: "Architecture Preview Blueprint (optional)",
      type: "object",
      fields: [
        defineField({
          name: "eyebrow",
          title: "Eyebrow",
          type: "localizedString",
        }),
        defineField({
          name: "title",
          title: "Title",
          type: "localizedString",
        }),
        defineField({
          name: "layers",
          title: "Layers",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "diagramLayer",
              fields: [
                defineField({
                  name: "label",
                  title: "Layer Label",
                  type: "string",
                }),
                defineField({
                  name: "detail",
                  title: "Layer Detail",
                  type: "localizedString",
                }),
              ],
            }),
          ],
        }),
        defineField({
          name: "footerMeta",
          title: "Footer Meta",
          type: "localizedString",
        }),
      ],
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
      subtitle: "year",
      indexNumber: "indexNumber",
      media: "coverImage",
    },
    prepare({ title, subtitle, indexNumber, media }) {
      return {
        title: `${indexNumber ? `${indexNumber} · ` : ""}${title || "Untitled Project"}`,
        subtitle: subtitle || "Case Study",
        media,
      };
    },
  },
});
