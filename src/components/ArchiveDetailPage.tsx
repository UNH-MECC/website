import { useState, type ReactNode } from 'react';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Card } from '@astryxdesign/core/Card';
import { Carousel } from '@astryxdesign/core/Carousel';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Section } from '@astryxdesign/core/Section';
import { useSnapPaging } from '@astryxdesign/core/SnapPaging';
import { StackItem } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { TeamMember } from './HomePage';
import { TeamMemberModal } from './TeamMemberModal';
import { getYearCarouselMesh } from '../utils/avatarTone';

export interface ArchiveDetailProject {
  year: string;
  projectTitle: string;
  projectDescription: string;
  coverImage?: string;
  images?: string[];
  members: TeamMember[];
}

export interface ArchiveDetailPageProps {
  project: ArchiveDetailProject;
  children?: ReactNode;
}

export function ArchiveDetailPage({ project, children }: ArchiveDetailPageProps) {
  const snapPaging = useSnapPaging({ pages: 'item' });
  const [selectedMemberIndex, setSelectedMemberIndex] = useState<number | null>(
    null,
  );
  const selectedMember =
    selectedMemberIndex !== null
      ? project.members[selectedMemberIndex] ?? null
      : null;
  const canCycleMembers = project.members.length > 1;
  const heroTitle = project.projectTitle || `${project.year} UNH MECC`;
  const rawImages = project.images ?? [];
  const galleryImages =
    rawImages.length > 0
      ? rawImages
      : project.coverImage
        ? [project.coverImage]
        : [];
  const hasMembers = project.members.length > 0;
  const description = project.projectDescription?.trim() ?? '';
  const hasDescription = Boolean(description);
  const hasContent = Boolean(children);
  const hasDetails = hasDescription || hasContent;

  const teamSection = hasMembers ? (
    <Section
      variant="transparent"
      padding={8}
      dividers={hasDetails ? ['start', 'end', 'bottom'] : ['start', 'end']}
      height={hasDetails ? undefined : '100%'}
      className="mecc-page-section"
    >
      <VStack gap={5}>
        <Heading level={2}>Team</Heading>

        <VStack className="mecc-team-tray-outer" gap={0}>
          <VStack className="mecc-team-tray-inner" padding={3} gap={0}>
            <Grid
              columns={{ minWidth: 200, max: 4 }}
              gap={3}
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
      </VStack>
    </Section>
  ) : null;

  return (
    <VStack gap={0} height="100%">
      <Section
        variant="transparent"
        padding={8}
        dividers={['start', 'end', 'bottom']}
        className="mecc-page-section"
      >
        <VStack gap={3}>
          <Heading level={1} type="display-1" className="archive-serif-title">
            {heroTitle}
          </Heading>
        </VStack>
      </Section>

      <Section
        variant="transparent"
        padding={8}
        dividers={['start', 'end', 'bottom']}
        className="mecc-page-section"
      >
        {galleryImages.length > 0 ? (
          <Carousel
            gap={0}
            hasSnap={snapPaging}
            hasButtons={galleryImages.length > 1}
            hasEdgeFade={false}
            hasLoop
            label={`${heroTitle} image carousel`}
          >
            {galleryImages.map((src, index) => (
              <AspectRatio key={`${src}-${index}`} ratio={16 / 9} fit="cover">
                <img
                  src={src}
                  alt={`${heroTitle} photo ${index + 1}`}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : undefined}
                  decoding="async"
                />
              </AspectRatio>
            ))}
          </Carousel>
        ) : (
          <AspectRatio ratio={16 / 9}>
            <Card
              padding={6}
              width="100%"
              height="100%"
              data-carousel-mesh={getYearCarouselMesh(project.year)}
            >
              <VStack height="100%" vAlign="center" hAlign="center" gap={1}>
                <Text type="label" color="primary">
                  {heroTitle}
                </Text>
                <Text type="supporting" color="secondary">
                  Project imagery coming soon
                </Text>
              </VStack>
            </Card>
          </AspectRatio>
        )}
      </Section>

      {teamSection ? (
        hasDetails ? (
          teamSection
        ) : (
          <StackItem size="fill">{teamSection}</StackItem>
        )
      ) : null}

      {hasDetails ? (
        <StackItem size="fill">
          <Section
            variant="transparent"
            padding={8}
            dividers={['start', 'end']}
            height="100%"
            className="mecc-page-section"
          >
            <VStack gap={4}>
              {hasDescription ? (
                <Text type="body" color="secondary" as="p">
                  {description}
                </Text>
              ) : null}
              {children}
            </VStack>
          </Section>
        </StackItem>
      ) : !teamSection ? (
        <StackItem size="fill">
          <Section
            variant="transparent"
            padding={8}
            dividers={['start', 'end']}
            height="100%"
            className="mecc-page-section"
          />
        </StackItem>
      ) : null}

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
