// Lets a browser agent call the BaZi tools without clicking through the page.
// Small on purpose: the calculation loads on the first call.
type Json = Record<string, unknown>;
type ModelContext = {
  registerTool?: (tool: {
    name: string;
    description: string;
    inputSchema: Json;
    annotations: { readOnlyHint: boolean };
    execute: (args: Json) => Promise<{ content: { type: 'text'; text: string }[]; isError?: boolean }>;
  }) => unknown;
};
export type BaziTools = {
  list: () => Promise<{ name: string; description: string; inputSchema: Json }[]>;
  call: (name: string, args: Json) => Promise<{ ok: true; result: Json } | { ok: false; error: string }>;
};
declare global {
  interface Window {
    baziTools?: BaziTools;
  }
}

const load = () => import('./tools');

export const baziTools: BaziTools = {
  async list() {
    return (await load()).tools.map(({ name, description, inputSchema }) => ({
      name,
      description,
      inputSchema,
    }));
  },
  async call(name, args) {
    const { callTool, ToolError } = await load();
    try {
      return { ok: true, result: await callTool(name, args) };
    } catch (e) {
      return {
        ok: false,
        error: e instanceof ToolError ? e.message : 'The calculation did not finish. Try again.',
      };
    }
  },
};

/** Adds window.baziTools, and WebMCP tools where the browser has that draft interface. */
export async function offerTools() {
  window.baziTools = baziTools;
  const context =
    (navigator as { modelContext?: ModelContext }).modelContext ??
    (document as { modelContext?: ModelContext }).modelContext;
  if (typeof context?.registerTool !== 'function') return;
  for (const tool of await baziTools.list()) {
    try {
      await context.registerTool({
        ...tool,
        annotations: { readOnlyHint: true },
        execute: async (args) => {
          const reply = await baziTools.call(tool.name, args);
          return {
            content: [{ type: 'text', text: reply.ok ? JSON.stringify(reply.result) : reply.error }],
            ...(reply.ok ? {} : { isError: true }),
          };
        },
      });
    } catch {
      // The draft interface may refuse a name that is already there. window.baziTools still works.
    }
  }
}
