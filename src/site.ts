export const navigation = [
  ['Home', ''], ['Work', 'work/'], ['Research', 'research/'],
  ['Writing', 'writing/'], ['Art', 'art/'], ['Interests', 'interests/']
] as const;

export const social = {
  LinkedIn: 'https://www.linkedin.com/in/inahanninger/',
  GitHub: 'https://github.com/inahanninger',
  Medium: 'https://inahanninger.medium.com/',
  SoundCloud: 'https://soundcloud.com/edge-hog-198'
};

export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export function path(url: string) {
  return url.startsWith('https://') || url.startsWith('#') ? url : base + url.replace(/^\//, '');
}
export const art = {
  ginkgo: [1221, 1288], heart: [980, 1099], layers: [1295, 1214],
  work: [1536, 1024], quill: [1254, 1254], coasters: [2134, 737], portrait: [800, 800]
};
