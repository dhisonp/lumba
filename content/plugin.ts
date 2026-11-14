import type { Plugin, ViteDevServer } from "vite";
import { contentDir, loadContent } from "./load";

const id = "virtual:content";
const resolvedId = "\0" + id;

function reload(server: ViteDevServer, file: string) {
  if (!file.startsWith(contentDir) || !file.endsWith(".json")) return;
  const graph = server.environments.client.moduleGraph;
  const module = graph.getModuleById(resolvedId);
  if (module) graph.invalidateModule(module);
  server.ws.send({ type: "full-reload" });
}

/* Serves validated content as a module, so invalid content fails the dev overlay and the build. */
export function contentPlugin(): Plugin {
  return {
    name: "lumba-content",
    resolveId: (source) => (source === id ? resolvedId : undefined),
    load(source) {
      if (source !== resolvedId) return;
      return `export default ${JSON.stringify(loadContent())};`;
    },
    configureServer(server) {
      for (const event of ["add", "change", "unlink"] as const) {
        server.watcher.on(event, (file) => reload(server, file));
      }
    },
  };
}
