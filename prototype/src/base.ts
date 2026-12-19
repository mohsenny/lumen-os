// Files in public/ resolve against the build's base, so the demo also runs from a subpath.
export const pub = (path: string) => `${import.meta.env.BASE_URL}${path}`;
