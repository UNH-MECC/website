import { useState } from 'react';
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
import { TeamMemberModal } from './TeamMemberModal';

export interface TeamMember {
  name: string;
  photo?: string;
  title: string;
  description?: string;
  bio?: string;
  major?: string;
  graduationYear?: string;
  linkedin?: string;
  github?: string;
}

export interface HomePageProps {
  members: TeamMember[];
}

const PROJECT_IMAGES = [
  '/placeholders/slide-1.webp',
  '/placeholders/slide-2.webp',
  '/placeholders/slide-3.webp',
  '/placeholders/slide-4.webp',
];

const SPONSORS = [
  { name: 'U.S. Department of Energy', src: '/sponsors/doe.webp' },
  { name: 'New Hampshire Sea Grant', src: '/sponsors/nh-sea-grant.webp' },
  { name: 'University of New Hampshire', src: '/sponsors/unh.webp' },
];

export function HomePage({ members }: HomePageProps) {
  const snapPaging = useSnapPaging({ pages: 'item' });
  const [selectedMemberIndex, setSelectedMemberIndex] = useState<number | null>(
    null,
  );
  const selectedMember =
    selectedMemberIndex !== null ? members[selectedMemberIndex] ?? null : null;
  const canCycleMembers = members.length > 1;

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
            2027 UNH MECC
          </Heading>
        </VStack>
      </Section>

      <Section
        variant="transparent"
        padding={8}
        dividers={['start', 'end', 'bottom']}
        className="mecc-page-section"
      >
        {PROJECT_IMAGES.length > 0 ? (
          <Carousel
            gap={0}
            hasSnap={snapPaging}
            hasButtons={PROJECT_IMAGES.length > 1}
            hasEdgeFade={false}
            hasLoop
            label="2027 UNH MECC project gallery"
          >
            {PROJECT_IMAGES.map((src, index) => (
              <AspectRatio key={`${src}-${index}`} ratio={16 / 9} fit="cover">
                <img
                  src={src}
                  alt={`2027 UNH MECC project photo ${index + 1}`}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              </AspectRatio>
            ))}
          </Carousel>
        ) : (
          <AspectRatio ratio={16 / 9}>
            <Card padding={6} width="100%" height="100%">
              <VStack height="100%" vAlign="center" hAlign="center">
                <Text type="supporting" color="secondary">
                  Project imagery coming soon
                </Text>
              </VStack>
            </Card>
          </AspectRatio>
        )}
      </Section>

      <Section
        variant="transparent"
        padding={8}
        dividers={['start', 'end', 'bottom']}
        className="mecc-page-section"
      >
        <VStack gap={5}>
          <Heading level={2} id="team">
            Team
          </Heading>

          <Grid columns={{ minWidth: 220, max: 4 }} gap={5} className="mecc-team-grid">
            {members.map((member, index) => (
              <ClickableCard
                key={member.name}
                label={`View profile for ${member.name}, ${member.title}`}
                padding={4}
                onClick={() => setSelectedMemberIndex(index)}
              >
                <VStack gap={3}>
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
                    <Avatar name={member.name} size="lg" shape="rounded" />
                  )}

                  <VStack gap={1}>
                    <Heading level={3}>{member.name}</Heading>
                    <Text type="supporting" color="secondary">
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
      </Section>

      <StackItem size="fill">
        <Section
          variant="transparent"
          padding={8}
          dividers={['start', 'end']}
          height="100%"
          className="mecc-page-section"
        >
          <VStack gap={5}>
            <Heading level={2} id="sponsors">
              Sponsors
            </Heading>
            <Grid columns={{ minWidth: 200, max: 3 }} gap={8} align="center">
              {SPONSORS.map((sponsor) => (
                <AspectRatio key={sponsor.name} ratio={10 / 3} fit="contain">
                  <img
                    src={sponsor.src}
                    alt={sponsor.name}
                    loading="lazy"
                    decoding="async"
                  />
                </AspectRatio>
              ))}
            </Grid>
          </VStack>
        </Section>
      </StackItem>
      <TeamMemberModal
        member={selectedMember}
        onClose={() => setSelectedMemberIndex(null)}
        onPrevious={
          canCycleMembers
            ? () =>
                setSelectedMemberIndex((prev) =>
                  prev !== null
                    ? (prev - 1 + members.length) % members.length
                    : null,
                )
            : undefined
        }
        onNext={
          canCycleMembers
            ? () =>
                setSelectedMemberIndex((prev) =>
                  prev !== null ? (prev + 1) % members.length : null,
                )
            : undefined
        }
      />
    </VStack>
  );
}
