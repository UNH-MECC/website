import { useEffect, useRef, type TouchEvent } from 'react';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Card } from '@astryxdesign/core/Card';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Dialog } from '@astryxdesign/core/Dialog';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { UpdateArticleImage } from '../types/updates';

export interface ArticleLightboxModalProps {
  images: UpdateArticleImage[];
  articleTitle: string;
  activeIndex: number | null;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
}

export function ArticleLightboxModal({
  images,
  articleTitle,
  activeIndex,
  onSelectIndex,
  onClose,
}: ArticleLightboxModalProps) {
  const isOpen = activeIndex !== null && images.length > 0;
  const safeIndex =
    isOpen && activeIndex !== null
      ? ((activeIndex % images.length) + images.length) % images.length
      : 0;
  const activeImage = isOpen ? images[safeIndex] : null;
  const canNavigate = images.length > 1;
  const modalContainerRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const thumbsRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const rafId = window.requestAnimationFrame(() => {
      modalContainerRef.current?.focus({ preventScroll: true });
    });
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isOpen]);

  const handlePrevious = () => {
    if (!canNavigate) return;
    onSelectIndex((safeIndex - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    if (!canNavigate) return;
    onSelectIndex((safeIndex + 1) % images.length);
  };

  useEffect(() => {
    if (!isOpen || !canNavigate) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        modalContainerRef.current?.focus({ preventScroll: true });
        onSelectIndex((safeIndex - 1 + images.length) % images.length);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        modalContainerRef.current?.focus({ preventScroll: true });
        onSelectIndex((safeIndex + 1) % images.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, canNavigate, safeIndex, images.length, onSelectIndex]);

  useEffect(() => {
    if (!isOpen || !thumbsRef.current) return;
    const activeThumb = thumbsRef.current.querySelector<HTMLElement>(
      '[data-active="true"]',
    );
    activeThumb?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [isOpen, safeIndex]);

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    if (!canNavigate || event.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !canNavigate || event.changedTouches.length !== 1) return;

    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) {
        handleNext();
      } else {
        handlePrevious();
      }
    }
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
  };

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      width="min(1040px, calc(100vw - var(--spacing-6)))"
      maxHeight="calc(100svh - var(--spacing-8))"
      padding={0}
      className="mecc-lightbox-dialog"
      aria-label={articleTitle ? `${articleTitle} gallery` : 'Image gallery'}
    >
      {activeImage ? (
        <VStack
          ref={modalContainerRef}
          tabIndex={-1}
          gap={4}
          padding={5}
          className="mecc-lightbox-inner"
        >
          <HStack hAlign="between" vAlign="center" gap={3}>
            <Heading level={3} maxLines={1} className="mecc-lightbox-meta">
              {articleTitle}
            </Heading>
            <HStack
              gap={2}
              vAlign="center"
              wrap="nowrap"
              className="mecc-lightbox-header-actions"
            >
              {canNavigate ? (
                <Text
                  type="supporting"
                  color="secondary"
                  className="mecc-lightbox-counter"
                >
                  {safeIndex + 1} / {images.length}
                </Text>
              ) : null}
              <IconButton
                className="mecc-lightbox-close"
                icon={<Icon icon="close" size="sm" />}
                label="Close gallery"
                variant="ghost"
                size="sm"
                onClick={onClose}
              />
            </HStack>
          </HStack>

          <HStack
            className="mecc-lightbox-stage"
            vAlign="center"
            hAlign="center"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchCancel}
          >
            <AspectRatio
              key={`${safeIndex}-${activeImage.src ?? activeImage.alt}`}
              ratio={16 / 9}
              fit="contain"
              className="mecc-lightbox-media"
            >
              {activeImage.src ? (
                <img
                  src={activeImage.src}
                  alt={activeImage.alt}
                  className="mecc-lightbox-image"
                  decoding="async"
                />
              ) : (
                <Card
                  padding={6}
                  width="100%"
                  height="100%"
                  data-carousel-mesh={activeImage.mesh ?? 'ocean'}
                >
                  <VStack
                    height="100%"
                    vAlign="center"
                    hAlign="center"
                    gap={1}
                  >
                    <Text type="label" color="primary">
                      {activeImage.alt}
                    </Text>
                  </VStack>
                </Card>
              )}
            </AspectRatio>
          </HStack>

          {activeImage.caption ? (
            <Text
              as="p"
              type="supporting"
              color="secondary"
              display="block"
              className="mecc-lightbox-caption"
            >
              {activeImage.caption}
            </Text>
          ) : null}

          {canNavigate ? (
            <HStack
              gap={2}
              vAlign="center"
              hAlign="center"
              wrap="nowrap"
              className="mecc-lightbox-controls"
            >
              <IconButton
                icon={<Icon icon="chevronLeft" size="sm" />}
                label="Previous image"
                variant="ghost"
                size="sm"
                className="mecc-lightbox-nav-btn"
                onClick={handlePrevious}
              />
              <HStack
                ref={thumbsRef}
                gap={2}
                wrap="nowrap"
                className="mecc-lightbox-thumbs"
                aria-label="Gallery thumbnails"
              >
                {images.map((image, index) => {
                  const isActive = index === safeIndex;
                  return (
                    <ClickableCard
                      key={`${image.src ?? image.alt}-${index}`}
                      padding={0}
                      label={`View image ${index + 1}: ${image.alt}`}
                      className="mecc-lightbox-thumb"
                      data-active={isActive ? 'true' : 'false'}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => onSelectIndex(index)}
                    >
                      <AspectRatio ratio={16 / 10} fit="cover">
                        {image.src ? (
                          <img
                            src={image.src}
                            alt={image.alt}
                            className="mecc-lightbox-thumb-img"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <Card
                            padding={1}
                            width="100%"
                            height="100%"
                            data-carousel-mesh={image.mesh ?? 'ocean'}
                          >
                            <VStack height="100%" vAlign="center" hAlign="center">
                              <Text type="supporting" size="xsm" color="primary">
                                {index + 1}
                              </Text>
                            </VStack>
                          </Card>
                        )}
                      </AspectRatio>
                    </ClickableCard>
                  );
                })}
              </HStack>
              <IconButton
                icon={<Icon icon="chevronRight" size="sm" />}
                label="Next image"
                variant="ghost"
                size="sm"
                className="mecc-lightbox-nav-btn"
                onClick={handleNext}
              />
            </HStack>
          ) : null}
        </VStack>
      ) : null}
    </Dialog>
  );
}
