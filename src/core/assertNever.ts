/** À placer dans le `default` de tout `switch` exhaustif : un cas oublié devient une erreur de compilation. */
export function assertNever(x: never): never {
  throw new Error(`Cas non géré : ${JSON.stringify(x)}`);
}
