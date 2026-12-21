import type { APIRoute, GetStaticPaths } from 'astro';
import {
  INITIAL_INLINE_COUNT,
  UPDATES_CHUNK_SIZE,
  type UpdatesChunkResponse,
} from '../../types/updates';
import { loadSortedUpdates } from '../../utils/updates.server';

export const getStaticPaths: GetStaticPaths = async () => {
  const allUpdates = await loadSortedUpdates();
  const remaining = allUpdates.slice(INITIAL_INLINE_COUNT);
  const totalChunks = Math.ceil(remaining.length / UPDATES_CHUNK_SIZE);

  return Array.from({ length: totalChunks }, (_, pageIndex) => {
    const start = pageIndex * UPDATES_CHUNK_SIZE;
    const articles = remaining.slice(start, start + UPDATES_CHUNK_SIZE);
    const page = pageIndex + 1;
    const hasMore = start + UPDATES_CHUNK_SIZE < remaining.length;

    const payload: UpdatesChunkResponse = {
      page,
      hasMore,
      articles,
    };

    return {
      params: { page: String(page) },
      props: payload,
    };
  });
};

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(props), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
