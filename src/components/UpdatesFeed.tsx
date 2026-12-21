import { Fragment, memo, useCallback, useEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Divider } from '@astryxdesign/core/Divider';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import {
  INITIAL_INLINE_COUNT,
  UPDATES_CHUNK_SIZE,
  type UpdateArticle,
  type UpdateArticleImage,
  type UpdatesChunkResponse,
} from '../types/updates';
import { ArticleBentoMedia } from './ArticleBentoMedia';
import { ArticleLightboxModal } from './ArticleLightboxModal';
import '../styles/updates-feed.css';

export interface UpdatesFeedProps {
  initialUpdates: UpdateArticle[];
  totalUpdates: number;
}

interface LightboxState {
  images: UpdateArticleImage[];
  title: string;
  index: number;
}

const chunkCache = new Map<number, UpdateArticle[]>();
const inflightChunks = new Map<number, Promise<UpdateArticle[]>>();

function getChunkPageForIndex(index: number): number {
  return Math.floor((index - INITIAL_INLINE_COUNT) / UPDATES_CHUNK_SIZE) + 1;
}

function fetchUpdatesChunk(page: number): Promise<UpdateArticle[]> {
  const cached = chunkCache.get(page);
  if (cached) {
    return Promise.resolve(cached);
  }
  const inflight = inflightChunks.get(page);
  if (inflight) {
    return inflight;
  }

  const request = fetch(`/updates/${page}.json`)
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Failed to load updates chunk ${page}`);
      }
      const data = (await response.json()) as UpdatesChunkResponse;
      chunkCache.set(page, data.articles);
      return data.articles;
    })
    .finally(() => {
      inflightChunks.delete(page);
    });

  inflightChunks.set(page, request);
  return request;
}

const UpdateArticleItem = memo(function UpdateArticleItem({
  article,
  isFirst,
  isPeeking,
  isLoadingMore,
  onExpand,
  onOpenLightbox,
}: {
  article: UpdateArticle;
  isFirst: boolean;
  isPeeking: boolean;
  isLoadingMore: boolean;
  onExpand: () => void;
  onOpenLightbox: (
    images: UpdateArticleImage[],
    title: string,
    index: number,
  ) => void;
}) {
  const renderedParagraphs = isPeeking
    ? article.paragraphs.slice(0, 2)
    : article.paragraphs;

  return (
    <VStack
      as="article"
      gap={4}
      className="mecc-update-article"
      data-peeking={isPeeking ? 'true' : 'false'}
    >
      <ArticleBentoMedia
        images={article.images}
        title={article.title}
        isFirst={isFirst}
        onOpenLightbox={onOpenLightbox}
      />

      <Grid gap={6} className="mecc-update-content-grid">
        <VStack gap={1.5} className="mecc-update-meta-col">
          <Heading level={2}>{article.title}</Heading>
          <Text type="supporting" color="secondary">
            {article.date} · {article.author}
          </Text>
        </VStack>

        <VStack gap={3} className="mecc-update-body-col">
          {renderedParagraphs.length > 0 ? (
            <VStack
              gap={3}
              className={
                isPeeking
                  ? 'mecc-update-body mecc-update-body-peek'
                  : 'mecc-update-body'
              }
            >
              {renderedParagraphs.map((paragraph, index) => (
                <Text key={index} as="p" type="body" color="secondary">
                  {paragraph}
                </Text>
              ))}
            </VStack>
          ) : null}
        </VStack>
      </Grid>

      {isPeeking ? (
        <HStack hAlign="center" className="mecc-update-expand-row">
          <Button
            label="View more +"
            variant="ghost"
            size="sm"
            isLoading={isLoadingMore}
            onClick={onExpand}
          />
        </HStack>
      ) : null}
    </VStack>
  );
});

export function UpdatesFeed({
  initialUpdates,
  totalUpdates,
}: UpdatesFeedProps) {
  const [articles, setArticles] = useState<UpdateArticle[]>(initialUpdates);
  const [expandedCount, setExpandedCount] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const visibleCount =
    expandedCount < totalUpdates
      ? Math.min(expandedCount + 1, articles.length)
      : articles.length;

  useEffect(() => {
    if (articles.length >= totalUpdates) {
      return;
    }
    const nextPage = getChunkPageForIndex(articles.length);
    if (!chunkCache.has(nextPage)) {
      fetchUpdatesChunk(nextPage).catch(() => {
        // Prefetch failure is handled when the user clicks "View more +".
      });
    }
  }, [articles.length, totalUpdates, expandedCount]);

  const handleOpenLightbox = useCallback(
    (images: UpdateArticleImage[], title: string, index: number) => {
      setLightbox({ images, title, index });
    },
    [],
  );

  const handleSelectLightboxIndex = useCallback((index: number) => {
    setLightbox((prev) => (prev ? { ...prev, index } : null));
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightbox(null);
  }, []);

  const handleExpand = useCallback(async () => {
    const nextExpanded =
      expandedCount === 0
        ? Math.min(1, totalUpdates)
        : Math.min(expandedCount + 3, totalUpdates);
    const neededCount = Math.min(nextExpanded + 1, totalUpdates);

    if (articles.length < neededCount) {
      const startPage = getChunkPageForIndex(articles.length);
      const endPage = getChunkPageForIndex(neededCount - 1);
      const pagesToLoad: number[] = [];
      for (let page = startPage; page <= endPage; page += 1) {
        pagesToLoad.push(page);
      }

      const needsNetwork = pagesToLoad.some((page) => !chunkCache.has(page));
      if (needsNetwork) {
        setIsLoadingMore(true);
      }

      try {
        const chunks = await Promise.all(
          pagesToLoad.map((page) => fetchUpdatesChunk(page)),
        );
        setArticles((prev) => {
          const seen = new Set(prev.map((item) => item.id));
          const merged = [...prev];
          for (const chunk of chunks) {
            for (const item of chunk) {
              if (!seen.has(item.id)) {
                seen.add(item.id);
                merged.push(item);
              }
            }
          }
          return merged;
        });
      } finally {
        if (needsNetwork) {
          setIsLoadingMore(false);
        }
      }
    }

    setExpandedCount(nextExpanded);
  }, [articles.length, expandedCount, totalUpdates]);

  if (articles.length === 0) {
    return (
      <Text as="p" type="body" color="secondary">
        Project updates coming soon.
      </Text>
    );
  }

  const visibleArticles = articles.slice(0, visibleCount);

  return (
    <>
      <VStack gap={8} className="mecc-updates-feed">
        {visibleArticles.map((article, index) => {
          const isPeeking =
            expandedCount < totalUpdates && index === visibleArticles.length - 1;

          return (
            <Fragment key={article.id}>
              {index > 0 ? (
                <Divider variant="subtle" className="mecc-update-divider" />
              ) : null}
              <UpdateArticleItem
                article={article}
                isFirst={index === 0}
                isPeeking={isPeeking}
                isLoadingMore={isPeeking && isLoadingMore}
                onExpand={handleExpand}
                onOpenLightbox={handleOpenLightbox}
              />
            </Fragment>
          );
        })}
      </VStack>

      <ArticleLightboxModal
        images={lightbox?.images ?? []}
        articleTitle={lightbox?.title ?? ''}
        activeIndex={lightbox?.index ?? null}
        onSelectIndex={handleSelectLightboxIndex}
        onClose={handleCloseLightbox}
      />
    </>
  );
}
