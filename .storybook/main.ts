import { dirname } from "path";

import { fileURLToPath } from "url";
import { defineMain } from "@storybook/react-vite/node";

/**
 * This function is used to resolve the absolute path of a package.
 * It is needed in projects that use Yarn PnP or are set up within a monorepo.
 */
function getAbsolutePath(value: string): any {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}
export default defineMain({
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [getAbsolutePath("@storybook/addon-docs")],
  framework: {
    name: getAbsolutePath("@storybook/react-vite"),
    options: {},
  },
  experimental_indexers: async (existing) => {
    const defaultIndexer = existing![0]!;
    const createIndex = defaultIndexer.createIndex;
    defaultIndexer.createIndex = async (fileName, options) => {
      const result = await createIndex.call(defaultIndexer, fileName, options);

      return [
        ...result.map((idx) => ({
          ...idx,
          tags: idx.tags?.filter((t) => !t.startsWith("path:")),
        })),
        ...result
          .filter((idx) => idx.tags?.some((t) => t.startsWith("path:")))
          .map((idx) => ({
            ...idx,
            tags: idx.tags?.filter((t) => !t.startsWith("path:")),
            title: `${idx.tags!.find((t) => t.startsWith("path:"))!.split(":")[1]}/${idx.title?.split("/").reverse()[0]}`,
            __id: `${idx.__id}:alt`,
          })),
      ];
    };
    return existing;
  },
});
