import { useCallback, useState, type ReactNode } from 'react';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Avatar } from '@astryxdesign/core/Avatar';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Section } from '@astryxdesign/core/Section';
import { StackItem } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { UpdateArticleImage } from '../types/updates';
import { ArticleBentoMedia } from './ArticleBentoMedia';
import { ArticleLightboxModal } from './ArticleLightboxModal';
import type { TeamMember } from './HomePage';
import { TeamMemberModal } from './TeamMemberModal';

export interface ArchiveDetailProject {
  year: string;
  projectTitle: string;
  projectDescription: string;
  author?: string;
  images: UpdateArticleImage[];
  paragraphs: string[];
  members: TeamMember[];
}

export interface ArchiveDetailPageProps {
  project: ArchiveDetailProject;
  children?: ReactNode;
}

interface LightboxState {
  images: UpdateArticleImage[];
  title: string;
  index: number;
}

export function ArchiveDetailPage({ project, children }: ArchiveDetailPageProps) {
  const [selectedMemberIndex, setSelectedMemberIndex] = useState<number | null>(
    null,
  );
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const selectedMember =
    selectedMemberIndex !== null
      ? project.members[selectedMemberIndex] ?? null
      : null;
  const canCycleMembers = project.members.length > 1;
  const projectTitle = project.projectTitle || `${project.year} UNH MECC`;
  const articleHeading =
    project.projectDescription?.trim() || `${project.year} UNH MECC`;
  const author = project.author?.trim() || 'UNH MECC Team';
  const hasMembers = project.members.length > 0;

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

  const articleSection = (
    <Section
      variant="transparent"
      padding={8}
      dividers={hasMembers ? ['bottom'] : undefined}
      height={hasMembers ? undefined : '100%'}
      className="mecc-page-section"
    >
      <VStack as="article" gap={4} className="mecc-update-article">
        <ArticleBentoMedia
          images={project.images}
          title={projectTitle}
          isFirst
          onOpenLightbox={handleOpenLightbox}
        />

        <Grid gap={6} className="mecc-update-content-grid">
          <VStack gap={1.5} className="mecc-update-meta-col">
            <Heading level={2}>{articleHeading}</Heading>
            <Text type="supporting" color="secondary">
              {author}
            </Text>
          </VStack>

          <VStack gap={3} className="mecc-update-body-col">
            {project.paragraphs.length > 0 ? (
              <VStack gap={3} className="mecc-update-body">
                {project.paragraphs.map((paragraph, index) => (
                  <Text key={index} as="p" type="body" color="secondary">
                    {paragraph}
                  </Text>
                ))}
              </VStack>
            ) : null}
            {children}
          </VStack>
        </Grid>
      </VStack>
    </Section>
  );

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
            {projectTitle}
          </Heading>
        </VStack>
      </Section>

      {hasMembers ? (
        articleSection
      ) : (
        <StackItem size="fill">{articleSection}</StackItem>
      )}

      {hasMembers ? (
        <StackItem size="fill">
          <Section
            variant="transparent"
            padding={8}
            height="100%"
            className="mecc-page-section"
          >
            <VStack gap={5}>
              <Heading level={2}>Team</Heading>

              <VStack className="mecc-team-panel" padding={2} gap={0}>
                <Grid
                  columns={{ minWidth: 200, max: 4 }}
                  gap={2}
                  align="stretch"
                  className="mecc-team-grid"
                >
                  {project.members.map((member, index) => (
                    <ClickableCard
                      key={member.name}
                      label={`View profile for ${member.name}, ${member.title}`}
                      padding={4}
                      height="100%"
                      onClick={() => setSelectedMemberIndex(index)}
                    >
                      <VStack gap={3} className="mecc-team-card-stack">
                        {member.photo ? (
                          <AspectRatio ratio={4 / 5} fit="cover">
                            <img
                              src={member.photo}
                              alt={`Photo of ${member.name}`}
                              loading="lazy"
                              decoding="async"
                            />
                          </AspectRatio>
                        ) : (
                          <Avatar
                            name={member.name}
                            size="lg"
                            shape="rounded"
                            tooltip={false}
                          />
                        )}

                        <VStack gap={1} className="mecc-team-card-text">
                          <Heading
                            level={3}
                            maxLines={1}
                            className="mecc-team-card-name"
                          >
                            {member.name}
                          </Heading>
                          <Text
                            type="supporting"
                            color="secondary"
                            display="block"
                            maxLines={1}
                            className="mecc-team-card-role"
                          >
                            {member.title}
                          </Text>
                          {member.description?.trim() ? (
                            <Text type="supporting" color="secondary" as="p">
                              {member.description.trim()}
                            </Text>
                          ) : null}
                        </VStack>
                      </VStack>
                    </ClickableCard>
                  ))}
                </Grid>
              </VStack>
            </VStack>
          </Section>
        </StackItem>
      ) : null}

      <ArticleLightboxModal
        images={lightbox?.images ?? []}
        articleTitle={lightbox?.title ?? ''}
        activeIndex={lightbox?.index ?? null}
        onSelectIndex={handleSelectLightboxIndex}
        onClose={handleCloseLightbox}
      />

      <TeamMemberModal
        member={selectedMember}
        onClose={() => setSelectedMemberIndex(null)}
        onPrevious={
          canCycleMembers
            ? () =>
                setSelectedMemberIndex((prev) =>
                  prev !== null
                    ? (prev - 1 + project.members.length) %
                      project.members.length
                    : null,
                )
            : undefined
        }
        onNext={
          canCycleMembers
            ? () =>
                setSelectedMemberIndex((prev) =>
                  prev !== null ? (prev + 1) % project.members.length : null,
                )
            : undefined
        }
      />
    </VStack>
  );
}
