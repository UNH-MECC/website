import { memo } from 'react';
import { Card } from '@astryxdesign/core/Card';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Grid } from '@astryxdesign/core/Grid';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { UpdateArticleImage } from '../types/updates';
import '../styles/updates-feed.css';

export interface ArticleBentoMediaProps {
  images: UpdateArticleImage[];
  title: string;
  isFirst: boolean;
  onOpenLightbox: (
    images: UpdateArticleImage[],
    title: string,
    index: number,
  ) => void;
}

export const ArticleBentoMedia = memo(function ArticleBentoMedia({
  images,
  title,
  isFirst,
  onOpenLightbox,
}: ArticleBentoMediaProps) {
  if (images.length === 0) {
    return null;
  }

  const visibleTiles = images.slice(0, 5);
  const count = visibleTiles.length;
  const extraDesktop = Math.max(0, images.length - 5);
  const extraMobile = Math.max(0, images.length - 3);

  return (
    <Grid
      gap={1}
      className="mecc-bento-grid"
      data-count={String(count)}
      aria-label={`${title} images`}
    >
      {visibleTiles.map((image, index) => {
        const showMobileOverflow = index === 2 && extraMobile > 0;
        const showDesktopOverflow = index === 4 && extraDesktop > 0;
        return (
          <ClickableCard
            key={`${image.src ?? image.alt}-${index}`}
            padding={0}
            className="mecc-bento-tile"
            data-tile={String(index + 1)}
            label={`Open image ${index + 1} of ${images.length}: ${image.alt}`}
            onClick={() => onOpenLightbox(images, title, index)}
          >
            {image.src ? (
              <img
                src={image.src}
                alt={image.alt}
                className="mecc-bento-img"
                loading={isFirst && index === 0 ? 'eager' : 'lazy'}
                fetchPriority={isFirst && index === 0 ? 'high' : undefined}
                decoding="async"
              />
            ) : (
              <Card
                padding={count === 1 ? 6 : 3}
                width="100%"
                height="100%"
                className="mecc-bento-placeholder"
                data-carousel-mesh={image.mesh ?? 'ocean'}
              >
                <VStack
                  width="100%"
                  height="100%"
                  vAlign="center"
                  hAlign="center"
                  gap={0.5}
                  className="mecc-bento-placeholder-inner"
                  data-hide-mobile={showMobileOverflow ? 'true' : undefined}
                  data-hide-desktop={showDesktopOverflow ? 'true' : undefined}
                >
                  <Text
                    type="label"
                    color="primary"
                    display="block"
                    maxLines={1}
                    size={index === 0 || count <= 2 ? undefined : 'sm'}
                    className="mecc-bento-placeholder-text"
                  >
                    {image.alt}
                  </Text>
                  {index === 0 && image.caption ? (
                    <Text
                      type="supporting"
                      color="secondary"
                      display="block"
                      maxLines={1}
                      className="mecc-bento-placeholder-text"
                    >
                      {image.caption}
                    </Text>
                  ) : null}
                </VStack>
              </Card>
            )}
            {showMobileOverflow ? (
              <VStack
                vAlign="center"
                hAlign="center"
                className="mecc-bento-overflow mecc-bento-overflow-mobile"
              >
                <Text type="label" color="primary">
                  +{extraMobile} more
                </Text>
              </VStack>
            ) : null}
            {showDesktopOverflow ? (
              <VStack
                vAlign="center"
                hAlign="center"
                className="mecc-bento-overflow mecc-bento-overflow-desktop"
              >
                <Text type="label" color="primary">
                  +{extraDesktop} more
                </Text>
              </VStack>
            ) : null}
          </ClickableCard>
        );
      })}
    </Grid>
  );
});
