/** Privacy-enhanced YouTube player: no YouTube cookies until the reader presses play. */
export const youtubeEmbedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`;
