import { useMemo, useState } from 'react';
// Ensure Vite pre-bundles react-dom/client in dev mode so Astro's React island hydrator receives ESM exports.
import 'react-dom/client';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Layout, LayoutContent } from '@astryxdesign/core/Layout';
import { List, ListItem } from '@astryxdesign/core/List';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { Section } from '@astryxdesign/core/Section';
import { StackItem } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { Toolbar } from '@astryxdesign/core/Toolbar';
import { VStack } from '@astryxdesign/core/VStack';

export interface ArchiveMember {
  name: string;
  photo?: string;
  title: string;
  description?: string;
}

export interface ArchiveProject {
  year: string;
  projectTitle: string;
  projectDescription: string;
  images: string[];
  coverImage?: string;
  members: ArchiveMember[];
}

export interface ArchivePageProps {
  projects: ArchiveProject[];
}

type ExplorerNode =
  | {
      id: string;
      name: string;
      type: 'folder';
      kind: 'year';
      year: string;
      children: ExplorerNode[];
    }
  | {
      id: string;
      name: string;
      type: 'folder';
      kind: 'team-folder' | 'media-folder';
      year: string;
      children: ExplorerNode[];
    }
  | {
      id: string;
      name: string;
      type: 'file';
      kind: 'overview';
      year: string;
      project: ArchiveProject;
    }
  | {
      id: string;
      name: string;
      type: 'file';
      kind: 'member';
      year: string;
      member: ArchiveMember;
    }
  | {
      id: string;
      name: string;
      type: 'file';
      kind: 'media';
      year: string;
      imageSrc: string;
      fileName: string;
    };

function getFileNameFromPath(src: string, index: number): string {
  const clean = src.split('?')[0]?.split('#')[0] ?? '';
  const segment = clean.split('/').filter(Boolean).pop();
  return segment || `Image ${index + 1}`;
}

function buildArchiveTree(projects: ArchiveProject[]): ExplorerNode[] {
  return projects.map((project) => {
    const children: ExplorerNode[] = [
      {
        id: `${project.year}-overview`,
        name: 'Overview',
        type: 'file',
        kind: 'overview',
        year: project.year,
        project,
      },
    ];

    if (project.members.length > 0) {
      children.push({
        id: `${project.year}-team`,
        name: 'Team',
        type: 'folder',
        kind: 'team-folder',
        year: project.year,
        children: project.members.map((member, index) => ({
          id: `${project.year}-member-${index}`,
          name: member.name,
          type: 'file',
          kind: 'member',
          year: project.year,
          member,
        })),
      });
    }

    if (project.images.length > 0) {
      children.push({
        id: `${project.year}-media`,
        name: 'Media',
        type: 'folder',
        kind: 'media-folder',
        year: project.year,
        children: project.images.map((imageSrc, index) => {
          const fileName = getFileNameFromPath(imageSrc, index);
          return {
            id: `${project.year}-media-${index}`,
            name: fileName,
            type: 'file',
            kind: 'media',
            year: project.year,
            imageSrc,
            fileName,
          };
        }),
      });
    }

    return {
      id: `year-${project.year}`,
      name: project.year,
      type: 'folder',
      kind: 'year',
      year: project.year,
      children,
    };
  });
}

function pathsEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, idx) => val === b[idx]);
}

export function ArchivePage({ projects }: ArchivePageProps) {
  const tree = useMemo(() => buildArchiveTree(projects), [projects]);

  const initialPath = useMemo(() => {
    const first = projects[0];
    return first ? [`year-${first.year}`, `${first.year}-overview`] : [];
  }, [projects]);

  const [historyState, setHistoryState] = useState<{
    entries: string[][];
    index: number;
  }>(() => ({
    entries: [initialPath],
    index: 0,
  }));

  const selectedPath = historyState.entries[historyState.index] ?? [];
  const canGoBack = historyState.index > 0;
  const canGoForward = historyState.index < historyState.entries.length - 1;

  const handleBack = () => {
    setHistoryState((prev) =>
      prev.index > 0 ? { ...prev, index: prev.index - 1 } : prev,
    );
  };

  const handleForward = () => {
    setHistoryState((prev) =>
      prev.index < prev.entries.length - 1
        ? { ...prev, index: prev.index + 1 }
        : prev,
    );
  };

  const handleSelect = (colIndex: number, item: ExplorerNode) => {
    setHistoryState((prev) => {
      const current = prev.entries[prev.index] ?? [];
      const nextPath = [...current.slice(0, colIndex), item.id];
      if (item.type === 'folder' && item.children.length > 0) {
        nextPath.push(item.children[0].id);
      }
      if (pathsEqual(nextPath, current)) return prev;
      const truncated = prev.entries.slice(0, prev.index + 1);
      return {
        entries: [...truncated, nextPath],
        index: truncated.length,
      };
    });
  };

  const { columns, selectedNodes, selectedFile, activeYear, breadcrumbText } =
    useMemo(() => {
      const cols: Array<{
        items: ExplorerNode[];
        selectedId: string | null;
        label: string;
      }> = [
        {
          items: tree,
          selectedId: selectedPath[0] ?? null,
          label: 'Archive',
        },
      ];

      const nodes: ExplorerNode[] = [];
      let currentItems = tree;

      for (let i = 0; i < selectedPath.length; i++) {
        const found = currentItems.find((item) => item.id === selectedPath[i]);
        if (!found) break;
        nodes.push(found);

        if (found.type === 'folder' && found.children.length > 0) {
          cols.push({
            items: found.children,
            selectedId: selectedPath[i + 1] ?? null,
            label: found.name,
          });
          currentItems = found.children;
        } else {
          break;
        }
      }

      const lastNode = nodes[nodes.length - 1] ?? null;
      const file = lastNode && lastNode.type === 'file' ? lastNode : null;
      const year = nodes[0]?.year ?? null;
      const crumbs = ['Archive', ...nodes.map((node) => node.name)].join(' / ');

      return {
        columns: cols,
        selectedNodes: nodes,
        selectedFile: file,
        activeYear: year,
        breadcrumbText: crumbs,
      };
    }, [tree, selectedPath]);

  return (
    <VStack gap={0} height="100%">
      <Section variant="transparent" padding={8} dividers={['start', 'end', 'bottom']}>
        <VStack gap={3}>
          <Heading level={1} type="display-1" className="archive-serif-title">
            Archive
          </Heading>
        </VStack>
      </Section>

      <StackItem size="fill">
        <Section variant="transparent" padding={8} dividers={['start', 'end']} height="100%">
          <Card padding={0}>
            <Layout
              height="auto"
              header={
                <Toolbar
                  label="Archive explorer"
                  size="sm"
                  variant="transparent"
                  dividers={['bottom']}
                  startContent={
                    <HStack gap={2} vAlign="center" wrap="wrap" width="100%" style={{ minWidth: 0 }}>
                      <HStack gap={1} vAlign="center">
                        <IconButton
                          variant="ghost"
                          size="sm"
                          icon={<Icon icon="chevronLeft" size="sm" />}
                          label="Back"
                          isDisabled={!canGoBack}
                          onClick={handleBack}
                        />
                        <IconButton
                          variant="ghost"
                          size="sm"
                          icon={<Icon icon="chevronRight" size="sm" />}
                          label="Forward"
                          isDisabled={!canGoForward}
                          onClick={handleForward}
                        />
                      </HStack>
                      <StackItem size="fill" style={{ minWidth: 0, maxWidth: '100%' }}>
                        <Text type="label" color="secondary" maxLines={1}>
                          {breadcrumbText}
                        </Text>
                      </StackItem>
                    </HStack>
                  }
                  endContent={
                    activeYear ? (
                      <Button
                        label="Open Page"
                        variant="secondary"
                        size="sm"
                        href={`/archive/${activeYear}`}
                      />
                    ) : undefined
                  }
                />
              }
              content={
                <LayoutContent padding={0} isScrollable={false}>
                  <HStack isScrollable>
                    {columns.map((col, colIndex) => {
                      const showDivider =
                        colIndex < columns.length - 1 || selectedFile != null;
                      return (
                        <StackItem
                          key={`${colIndex}-${selectedNodes[colIndex - 1]?.id ?? 'root'}`}
                          size="static"
                          isScrollable
                          aria-label={col.label}
                        >
                          <Section
                            width={176}
                            height="100%"
                            padding={2}
                            variant="transparent"
                            dividers={showDivider ? ['end'] : undefined}
                          >
                            <List density="compact" hasDividers={false}>
                              {col.items.map((item) => {
                                const isSelected = col.selectedId === item.id;
                                const isFolder = item.type === 'folder';
                                const iconName =
                                  item.kind === 'year'
                                    ? 'calendar'
                                    : isFolder
                                      ? 'viewColumns'
                                      : item.kind === 'overview'
                                        ? 'info'
                                        : 'copy';
                                return (
                                  <ListItem
                                    key={item.id}
                                    label={item.name}
                                    startContent={
                                      <Icon
                                        icon={iconName}
                                        color={isFolder ? 'accent' : 'secondary'}
                                        size="sm"
                                      />
                                    }
                                    endContent={
                                      isFolder ? (
                                        <Icon
                                          icon="chevronRight"
                                          size="xsm"
                                          color="secondary"
                                        />
                                      ) : undefined
                                    }
                                    onClick={() => handleSelect(colIndex, item)}
                                    isSelected={isSelected}
                                  />
                                );
                              })}
                            </List>
                          </Section>
                        </StackItem>
                      );
                    })}

                    {selectedFile ? (
                      <StackItem
                        size="fill"
                        isScrollable
                        aria-label={selectedFile.name}
                        style={{ minWidth: 260 }}
                      >
                        <Section
                          padding={6}
                          variant="transparent"
                          style={{ minWidth: 260 }}
                        >
                          {selectedFile.kind === 'overview' ? (
                            <VStack gap={4}>
                              {selectedFile.project.coverImage ? (
                                <AspectRatio ratio={4 / 3} fit="cover">
                                  <img
                                    src={selectedFile.project.coverImage}
                                    alt={`${selectedFile.project.projectTitle || `Project ${selectedFile.project.year}`} cover`}
                                    loading="lazy"
                                    decoding="async"
                                  />
                                </AspectRatio>
                              ) : null}

                              <VStack gap={2}>
                                <Heading level={2}>
                                  {selectedFile.project.projectTitle ||
                                    `Project ${selectedFile.project.year}`}
                                </Heading>
                                <Text type="body" color="secondary" as="p">
                                  {selectedFile.project.projectDescription ||
                                    'Project details coming soon.'}
                                </Text>
                              </VStack>

                              <MetadataList title="Project Details">
                                <MetadataListItem label="Year">
                                  {selectedFile.project.year}
                                </MetadataListItem>
                                <MetadataListItem label="Team Members">
                                  {String(selectedFile.project.members.length)}
                                </MetadataListItem>
                                <MetadataListItem label="Media Files">
                                  {String(selectedFile.project.images.length)}
                                </MetadataListItem>
                              </MetadataList>

                              <HStack gap={2} wrap="wrap">
                                <Button
                                  label="Open Full Page"
                                  variant="primary"
                                  href={`/archive/${selectedFile.project.year}`}
                                />
                              </HStack>
                            </VStack>
                          ) : null}

                          {selectedFile.kind === 'member' ? (
                            <VStack gap={4}>
                              {selectedFile.member.photo ? (
                                <AspectRatio ratio={4 / 5} fit="cover">
                                  <img
                                    src={selectedFile.member.photo}
                                    alt={`Photo of ${selectedFile.member.name}`}
                                    loading="lazy"
                                    decoding="async"
                                  />
                                </AspectRatio>
                              ) : (
                                <Avatar name={selectedFile.member.name} size={96} />
                              )}

                              <VStack gap={1}>
                                <Heading level={2}>{selectedFile.member.name}</Heading>
                                <Text type="supporting" color="secondary">
                                  {selectedFile.member.title}
                                </Text>
                                {selectedFile.member.description?.trim() ? (
                                  <Text type="body" color="secondary" as="p">
                                    {selectedFile.member.description.trim()}
                                  </Text>
                                ) : null}
                              </VStack>

                              <MetadataList title="Member">
                                <MetadataListItem label="Year">
                                  {selectedFile.year}
                                </MetadataListItem>
                                <MetadataListItem label="Role">
                                  {selectedFile.member.title}
                                </MetadataListItem>
                              </MetadataList>

                              <HStack gap={2} wrap="wrap">
                                <Button
                                  label="Open Year Page"
                                  variant="secondary"
                                  href={`/archive/${selectedFile.year}`}
                                />
                              </HStack>
                            </VStack>
                          ) : null}

                          {selectedFile.kind === 'media' ? (
                            <VStack gap={4}>
                              <AspectRatio ratio={4 / 3} fit="cover">
                                <img
                                  src={selectedFile.imageSrc}
                                  alt={`${selectedFile.year} project media: ${selectedFile.fileName}`}
                                  loading="lazy"
                                  decoding="async"
                                />
                              </AspectRatio>

                              <Heading level={2}>{selectedFile.fileName}</Heading>

                              <MetadataList title="Media">
                                <MetadataListItem label="Year">
                                  {selectedFile.year}
                                </MetadataListItem>
                                <MetadataListItem label="File">
                                  {selectedFile.fileName}
                                </MetadataListItem>
                              </MetadataList>

                              <HStack gap={2} wrap="wrap">
                                <Button
                                  label="Open Year Page"
                                  variant="secondary"
                                  href={`/archive/${selectedFile.year}`}
                                />
                              </HStack>
                            </VStack>
                          ) : null}
                        </Section>
                      </StackItem>
                    ) : null}
                  </HStack>
                </LayoutContent>
              }
            />
          </Card>
        </Section>
      </StackItem>
    </VStack>
  );
}
