import { useDesigns } from './useDesigns';

const MAX_POSTS = 11;

const useProfilePosts = (designId: string) => {
  const { designs } = useDesigns();

  return designs
    .filter((design) => design.id !== designId && design.format !== 'story')
    .flatMap((design) => (design.preview ? [design.preview] : []))
    .slice(0, MAX_POSTS);
};

export { useProfilePosts };
