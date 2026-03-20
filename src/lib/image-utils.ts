// Helper to resolve image paths for dynamic content
export const resolveImage = (path: string | undefined) => {
  const fallback = "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?q=80&w=2073&auto=format&fit=crop";
  if (!path || path === "") return fallback;
  if (path.startsWith('http')) return path;
  if (path.startsWith('src/assets/')) return `/${path}`;
  if (path.startsWith('/src/assets/')) return path;
  if (path.endsWith('.jpg') || path.endsWith('.jpeg') || path.endsWith('.png')) {
    return `/src/assets/${path}`;
  }
  return path;
};
