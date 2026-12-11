// What the render server's global setup provides to the `hydrate` project's
// tests.
declare module "vitest" {
  interface ProvidedContext {
    renderServerUrl: string;
  }
}

export {};
