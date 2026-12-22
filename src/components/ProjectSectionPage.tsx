import { Fragment, useCallback, useState } from 'react';
import { Divider } from '@astryxdesign/core/Divider';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Section } from '@astryxdesign/core/Section';
import { StackItem } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { UpdateArticleImage } from '../types/updates';
import { ArticleBentoMedia } from './ArticleBentoMedia';
import { ArticleLightboxModal } from './ArticleLightboxModal';
import '../styles/updates-feed.css';

export interface ProjectArticle {
  heading: string;
  date: string;
  author?: string;
  images: UpdateArticleImage[];
  paragraphs: string[];
}

export interface ProjectSectionPageProps {
  title: string;
  articles: ProjectArticle[];
}

interface LightboxState {
  images: UpdateArticleImage[];
  title: string;
  index: number;
}

export function ProjectSectionPage({
  title,
  articles,
}: ProjectSectionPageProps) {
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const handleOpenLightbox = useCallback(
    (images: UpdateArticleImage[], articleTitle: string, index: number) => {
      setLightbox({ images, title: articleTitle, index });
    },
    [],
  );

  const handleSelectLightboxIndex = useCallback((index: number) => {
    setLightbox((prev) => (prev ? { ...prev, index } : null));
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightbox(null);
  }, []);

  return (
    <VStack gap={0} height="100%">
      <Section
        variant="transparent"
        padding={8}
        dividers={['bottom']}
        className="mecc-page-section"
      >
        <VStack gap={3}>
          <Heading level={1} type="display-1" className="mecc-hero-title">
            {title}
          </Heading>
        </VStack>
      </Section>

      <StackItem size="fill">
        <Section
          variant="transparent"
          padding={8}
          height="100%"
          className="mecc-page-section"
        >
          <VStack gap={8} className="mecc-updates-feed">
            {articles.map((article, index) => (
              <Fragment key={article.heading}>
                {index > 0 ? <Divider className="mecc-update-divider" /> : null}
                <VStack as="article" gap={4} className="mecc-update-article">
                  <ArticleBentoMedia
                    images={article.images}
                    title={article.heading}
                    isFirst={index === 0}
                    onOpenLightbox={handleOpenLightbox}
                  />

                  <Grid gap={6} className="mecc-update-content-grid">
                    <VStack gap={1.5} className="mecc-update-meta-col">
                      <Heading level={2}>{article.heading}</Heading>
                      <Text type="supporting" color="secondary">
                        {article.date} · {article.author ?? 'UNH MECC Team'}
                      </Text>
                    </VStack>

                    <VStack gap={3} className="mecc-update-body-col">
                      <VStack gap={3} className="mecc-update-body">
                        {article.paragraphs.map((paragraph, pIndex) => (
                          <Text
                            key={pIndex}
                            as="p"
                            type="body"
                            color="secondary"
                          >
                            {paragraph}
                          </Text>
                        ))}
                      </VStack>
                    </VStack>
                  </Grid>
                </VStack>
              </Fragment>
            ))}
          </VStack>
        </Section>
      </StackItem>

      <ArticleLightboxModal
        images={lightbox?.images ?? []}
        articleTitle={lightbox?.title ?? ''}
        activeIndex={lightbox?.index ?? null}
        onSelectIndex={handleSelectLightboxIndex}
        onClose={handleCloseLightbox}
      />
    </VStack>
  );
}
