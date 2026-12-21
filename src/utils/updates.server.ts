import { getCollection } from 'astro:content';
import type {
  UpdateArticle,
  UpdateArticleImage,
  UpdateMeshVariant,
} from '../types/updates';

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function normalizeImages(
  title: string,
  images: Array<
    | string
    | {
        src?: string;
        alt?: string;
        caption?: string;
        mesh?: UpdateMeshVariant;
      }
  >,
  fallbackMesh?: UpdateMeshVariant,
): UpdateArticleImage[] {
  if (images.length === 0 && fallbackMesh) {
    return [{ alt: title, mesh: fallbackMesh }];
  }

  return images.map((item, index) => {
    if (typeof item === 'string') {
      return { src: item, alt: `${title} photo ${index + 1}` };
    }
    return {
      src: item.src,
      alt: item.alt?.trim() || `${title} photo ${index + 1}`,
      caption: item.caption?.trim() || undefined,
      mesh: item.mesh,
    };
  });
}

function splitParagraphs(body: string | undefined): string[] {
  if (!body) {
    return [];
  }
  return body
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .map((block) => block.trim())
    .filter(Boolean);
}

export async function loadSortedUpdates(): Promise<UpdateArticle[]> {
  const entries = await getCollection('updates');

  return entries
    .filter((entry) => entry.id.replace(/\.md$/i, '').toUpperCase() !== 'TEMPLATE')
    .sort((a, b) => {
      const timeDiff = b.data.date.getTime() - a.data.date.getTime();
      if (timeDiff !== 0) {
        return timeDiff;
      }
      return b.id.localeCompare(a.id);
    })
    .map((entry) => {
      const { title, date, author, images, mesh } = entry.data;
      return {
        id: entry.id,
        title,
        date: dateFormatter.format(date),
        isoDate: date.toISOString().slice(0, 10),
        author,
        images: normalizeImages(title, images, mesh),
        mesh,
        paragraphs: splitParagraphs(entry.body),
      };
    });
}
