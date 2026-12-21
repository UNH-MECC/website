import { useCallback, useEffect, useMemo, useRef, useState, type SVGProps } from 'react';
// Ensure Vite pre-bundles react-dom/client in dev mode so Astro's React island hydrator receives ESM exports.
import 'react-dom/client';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Collapsible, CollapsibleGroup } from '@astryxdesign/core/Collapsible';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Layout, LayoutContent } from '@astryxdesign/core/Layout';
import { List, ListItem } from '@astryxdesign/core/List';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { Section } from '@astryxdesign/core/Section';
import { StackItem } from '@astryxdesign/core/Stack';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Text } from '@astryxdesign/core/Text';
import { Toolbar } from '@astryxdesign/core/Toolbar';
import { VStack } from '@astryxdesign/core/VStack';
import '../styles/archive-mobile.css';

export interface ArchiveMember {
  name: string;
  photo?: string;
  title: string;
  description?: string;
  bio?: string;
  major?: string;
  academicTitle?: string;
  graduationYear?: string;
  linkedin?: string;
  github?: string;
}

const FALLBACK_BIO =
  'Team member on the UNH Marine Energy Collegiate Competition team.';

function normalizeExternalUrl(raw?: string): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^(?:www\.)?(?:linkedin\.com|github\.com)\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return undefined;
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

function InfoOutlineIcon({ style, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      width="1em"
      height="1em"
      aria-hidden="true"
      {...props}
      style={{ display: 'block', ...style }}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

function PersonOutlineIcon({ style, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      width="1em"
      height="1em"
      aria-hidden="true"
      {...props}
      style={{ display: 'block', ...style }}
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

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
  const explorerRef = useRef<HTMLElement | null>(null);
  const [collapsedMemberId, setCollapsedMemberId] = useState<string | null>(null);
  const [activeColIndex, setActiveColIndex] = useState<number>(() =>
    Math.max(0, initialPath.length - 1),
  );

  const selectedPath = historyState.entries[historyState.index] ?? [];
  const canGoBack = historyState.index > 0;
  const canGoForward = historyState.index < historyState.entries.length - 1;

  const blurExplorerFocus = useCallback(() => {
    const el = explorerRef.current;
    if (!el) return;
    el.dataset.tabNav = 'false';
    if (
      document.activeElement instanceof HTMLElement &&
      el.contains(document.activeElement)
    ) {
      document.activeElement.blur();
    }
  }, []);

  const scrollSelectedIntoView = useCallback((colIndex: number) => {
    window.requestAnimationFrame(() => {
      const selectedEl = explorerRef.current?.querySelector<HTMLElement>(
        `[data-explorer-col="${colIndex}"] [aria-current="true"]`,
      );
      selectedEl?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }, []);

  const handleBack = useCallback(() => {
    setCollapsedMemberId(null);
    blurExplorerFocus();
    setHistoryState((prev) => {
      if (prev.index <= 0) return prev;
      const nextIndex = prev.index - 1;
      const nextPath = prev.entries[nextIndex] ?? [];
      setActiveColIndex(Math.max(0, nextPath.length - 1));
      return { ...prev, index: nextIndex };
    });
  }, [blurExplorerFocus]);

  const handleForward = useCallback(() => {
    setCollapsedMemberId(null);
    blurExplorerFocus();
    setHistoryState((prev) => {
      if (prev.index >= prev.entries.length - 1) return prev;
      const nextIndex = prev.index + 1;
      const nextPath = prev.entries[nextIndex] ?? [];
      setActiveColIndex(Math.max(0, nextPath.length - 1));
      return { ...prev, index: nextIndex };
    });
  }, [blurExplorerFocus]);

  const handleSelect = useCallback(
    (colIndex: number, item: ExplorerNode) => {
      setCollapsedMemberId(null);
      setActiveColIndex(colIndex);
      blurExplorerFocus();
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
    },
    [blurExplorerFocus],
  );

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

  const clampedActiveCol = Math.min(activeColIndex, Math.max(0, columns.length - 1));

  useEffect(() => {
    const isEditable = (node: EventTarget | null): boolean => {
      if (!(node instanceof HTMLElement)) return false;
      const tag = node.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        node.isContentEditable
      );
    };

    const handlePointerDown = () => {
      if (explorerRef.current) {
        explorerRef.current.dataset.tabNav = 'false';
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const explorer = explorerRef.current;
      if (!explorer) return;

      if (event.key === 'Tab') {
        explorer.dataset.tabNav = 'true';
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (explorer.offsetParent === null) return;
      if (document.querySelector('dialog[open]')) return;
      if (document.documentElement.dataset.mobileMenuOpen === 'true') return;
      if (isEditable(event.target) || isEditable(document.activeElement)) return;

      if (
        event.key === 'ArrowUp' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowLeft' ||
        event.key === 'ArrowRight'
      ) {
        event.preventDefault();
        explorer.dataset.tabNav = 'false';
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }

        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          const col = columns[clampedActiveCol];
          if (!col || col.items.length === 0) return;
          const foundIdx = col.items.findIndex(
            (item) => item.id === col.selectedId,
          );
          const currentIdx = foundIdx === -1 ? 0 : foundIdx;
          const nextIdx =
            event.key === 'ArrowDown'
              ? Math.min(col.items.length - 1, currentIdx + 1)
              : Math.max(0, currentIdx - 1);
          if (nextIdx !== currentIdx || foundIdx === -1) {
            handleSelect(clampedActiveCol, col.items[nextIdx]);
            scrollSelectedIntoView(clampedActiveCol);
          }
          return;
        }

        if (event.key === 'ArrowRight') {
          if (clampedActiveCol < columns.length - 1) {
            const nextColIdx = clampedActiveCol + 1;
            const nextCol = columns[nextColIdx];
            setActiveColIndex(nextColIdx);
            if (!nextCol.selectedId && nextCol.items.length > 0) {
              handleSelect(nextColIdx, nextCol.items[0]);
            }
            scrollSelectedIntoView(nextColIdx);
          }
          return;
        }

        if (event.key === 'ArrowLeft') {
          if (clampedActiveCol > 0) {
            const prevColIdx = clampedActiveCol - 1;
            setActiveColIndex(prevColIdx);
            scrollSelectedIntoView(prevColIdx);
          }
          return;
        }
      }

      if (event.key === 'Escape') {
        explorer.dataset.tabNav = 'false';
        if (
          document.activeElement instanceof HTMLElement &&
          explorer.contains(document.activeElement)
        ) {
          event.preventDefault();
          document.activeElement.blur();
        }
        return;
      }

      if (event.key === 'Enter' && explorer.dataset.tabNav !== 'true') {
        explorer.dataset.tabNav = 'false';
        if (
          document.activeElement instanceof HTMLElement &&
          explorer.contains(document.activeElement)
        ) {
          event.preventDefault();
          document.activeElement.blur();
        }
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [columns, clampedActiveCol, handleSelect, scrollSelectedIntoView]);

  const activeYearNode = useMemo(() => {
    if (!activeYear) return tree[0] ?? null;
    return tree.find((node) => node.year === activeYear) ?? tree[0] ?? null;
  }, [tree, activeYear]);

  const activeProject = useMemo(() => {
    if (!activeYearNode) return projects[0] ?? null;
    return projects.find((project) => project.year === activeYearNode.year) ?? projects[0] ?? null;
  }, [projects, activeYearNode]);

  const activeSection: 'overview' | 'team' | 'media' =
    selectedNodes[1]?.kind === 'team-folder' && (activeProject?.members.length ?? 0) > 0
      ? 'team'
      : selectedNodes[1]?.kind === 'media-folder' && (activeProject?.images.length ?? 0) > 0
        ? 'media'
        : 'overview';

  const yearChildren = activeYearNode?.type === 'folder' ? activeYearNode.children : [];
  const teamFolderNode = yearChildren.find((child) => child.kind === 'team-folder');
  const mediaFolderNode = yearChildren.find((child) => child.kind === 'media-folder');
  const memberNodes =
    teamFolderNode?.type === 'folder'
      ? teamFolderNode.children.filter((child): child is Extract<ExplorerNode, { kind: 'member' }> => child.kind === 'member')
      : [];
  const mediaNodes =
    mediaFolderNode?.type === 'folder'
      ? mediaFolderNode.children.filter((child): child is Extract<ExplorerNode, { kind: 'media' }> => child.kind === 'media')
      : [];

  const activeMemberNode =
    selectedFile?.kind === 'member'
      ? selectedFile
      : memberNodes[0] ?? null;
  const activeMemberId = activeMemberNode?.id ?? '';
  const mobileAccordionValue =
    collapsedMemberId === activeMemberId ? '' : activeMemberId;

  const activeMediaNode =
    selectedFile?.kind === 'media'
      ? selectedFile
      : mediaNodes[0] ?? null;

  const handleMobileSelectYear = (year: string) => {
    const yearNode = tree.find((node) => node.year === year);
    if (yearNode) {
      handleSelect(0, yearNode);
    }
  };

  const handleMobileSelectSection = (section: 'overview' | 'team' | 'media') => {
    if (!activeYearNode || activeYearNode.type !== 'folder') return;
    const targetKind =
      section === 'team'
        ? 'team-folder'
        : section === 'media'
          ? 'media-folder'
          : 'overview';
    const targetNode = activeYearNode.children.find((child) => child.kind === targetKind);
    if (targetNode) {
      handleSelect(1, targetNode);
    }
  };

  const mobilePanelId = activeProject ? `archive-mobile-panel-${activeProject.year}` : 'archive-mobile-panel';

  return (
    <VStack gap={0} height="100%">
      <Section
        variant="transparent"
        padding={8}
        dividers={['bottom']}
        className="archive-hero-section"
      >
        <VStack gap={3}>
          <Heading level={1} type="display-1" className="mecc-hero-title">
            Archive
          </Heading>
        </VStack>
      </Section>

      <StackItem size="fill">
        <Section
          variant="transparent"
          padding={8}
          height="100%"
          className="archive-explorer-section"
        >
          <VStack
            ref={explorerRef}
            gap={0}
            width="100%"
            className="archive-desktop-explorer"
          >
            <Card padding={0} width="100%">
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
                            data-explorer-col={colIndex}
                            data-explorer-active={
                              colIndex === clampedActiveCol ? 'true' : 'false'
                            }
                          >
                            <List density="compact" hasDividers={false}>
                              {col.items.map((item) => {
                                const isSelected = col.selectedId === item.id;
                                const isFolder = item.type === 'folder';
                                const iconProp =
                                  item.kind === 'year'
                                    ? 'calendar'
                                    : isFolder
                                      ? 'viewColumns'
                                      : item.kind === 'overview'
                                        ? InfoOutlineIcon
                                        : item.kind === 'member'
                                          ? PersonOutlineIcon
                                          : 'copy';
                                const iconColor =
                                  item.kind === 'year'
                                    ? 'blue'
                                    : item.kind === 'team-folder'
                                      ? 'purple'
                                      : item.kind === 'media-folder'
                                        ? 'teal'
                                        : item.kind === 'overview'
                                          ? 'pink'
                                          : item.kind === 'member'
                                            ? 'cyan'
                                            : 'orange';
                                return (
                                  <ListItem
                                    key={item.id}
                                    label={item.name}
                                    startContent={
                                      <Icon
                                        icon={iconProp}
                                        color={iconColor}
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

                          {selectedFile.kind === 'member'
                            ? (() => {
                                const member = selectedFile.member;
                                const bio =
                                  member.bio?.trim() ||
                                  member.description?.trim() ||
                                  FALLBACK_BIO;
                                const major = member.major?.trim();
                                const academicTitle =
                                  member.academicTitle?.trim();
                                const linkedinUrl = normalizeExternalUrl(
                                  member.linkedin,
                                );
                                const githubUrl = normalizeExternalUrl(
                                  member.github,
                                );
                                const hasSocialLinks = Boolean(
                                  linkedinUrl || githubUrl,
                                );

                                return (
                                  <VStack gap={4}>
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
                                        size={96}
                                        tooltip={false}
                                      />
                                    )}

                                    <VStack gap={1}>
                                      <Heading level={2}>{member.name}</Heading>
                                      <Text type="supporting" color="secondary">
                                        {member.title}
                                      </Text>
                                    </VStack>

                                    <Text type="body" color="secondary" as="p">
                                      {bio}
                                    </Text>

                                    {major || academicTitle ? (
                                      <MetadataList>
                                        {major ? (
                                          <MetadataListItem label="Major">
                                            {major}
                                          </MetadataListItem>
                                        ) : (
                                          <MetadataListItem label="Academic Title">
                                            {academicTitle}
                                          </MetadataListItem>
                                        )}
                                      </MetadataList>
                                    ) : null}

                                    {hasSocialLinks ? (
                                      <HStack gap={2} wrap="wrap">
                                        {linkedinUrl ? (
                                          <Button
                                            label="LinkedIn"
                                            href={linkedinUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            variant="primary"
                                            size="sm"
                                            icon={
                                              <Icon
                                                icon="social:linkedin"
                                                size="sm"
                                              />
                                            }
                                            endContent={
                                              <Icon
                                                icon="externalLink"
                                                size="sm"
                                              />
                                            }
                                          />
                                        ) : null}
                                        {githubUrl ? (
                                          <Button
                                            label="GitHub"
                                            href={githubUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            variant="primary"
                                            size="sm"
                                            icon={
                                              <Icon
                                                icon="social:github"
                                                size="sm"
                                              />
                                            }
                                            endContent={
                                              <Icon
                                                icon="externalLink"
                                                size="sm"
                                              />
                                            }
                                          />
                                        ) : null}
                                      </HStack>
                                    ) : null}
                                  </VStack>
                                );
                              })()
                            : null}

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
          </VStack>

          <VStack gap={3} width="100%" className="archive-mobile-explorer">
            <HStack
              gap={2}
              width="100%"
              className="archive-mobile-year-pills"
              role="group"
              aria-label="Archive years"
            >
              {projects.map((project) => {
                const isSelected = activeProject?.year === project.year;
                return (
                  <Button
                    key={project.year}
                    label={project.year}
                    variant={isSelected ? 'primary' : 'secondary'}
                    size="sm"
                    aria-pressed={isSelected}
                    onClick={() => handleMobileSelectYear(project.year)}
                  />
                );
              })}
            </HStack>

            {activeProject ? (
              <Card padding={0} width="100%">
                <Section
                  variant="transparent"
                  paddingInline={4}
                  paddingBlockStart={2}
                  paddingBlockEnd={0}
                >
                  <TabList
                    value={activeSection}
                    onChange={(value) =>
                      handleMobileSelectSection(value as 'overview' | 'team' | 'media')
                    }
                    size="sm"
                    hasDivider
                    edge="bleed"
                    role="tablist"
                  >
                    <Tab
                      value="overview"
                      label="Overview"
                      panelId={mobilePanelId}
                      icon={<Icon icon={InfoOutlineIcon} color="pink" size="sm" />}
                    />
                    {memberNodes.length > 0 ? (
                      <Tab
                        value="team"
                        label="Team"
                        panelId={mobilePanelId}
                        icon={<Icon icon="viewColumns" color="purple" size="sm" />}
                      />
                    ) : null}
                    {mediaNodes.length > 0 ? (
                      <Tab
                        value="media"
                        label="Media"
                        panelId={mobilePanelId}
                        icon={<Icon icon="copy" color="teal" size="sm" />}
                      />
                    ) : null}
                  </TabList>
                </Section>

                <Section
                  id={mobilePanelId}
                  role="tabpanel"
                  variant="transparent"
                  padding={4}
                >
                  {activeSection === 'overview' ? (
                    <VStack gap={4}>
                      {activeProject.coverImage ? (
                        <AspectRatio ratio={4 / 3} fit="cover">
                          <img
                            src={activeProject.coverImage}
                            alt={`${activeProject.projectTitle || `Project ${activeProject.year}`} cover`}
                            loading="lazy"
                            decoding="async"
                          />
                        </AspectRatio>
                      ) : null}

                      <VStack gap={2}>
                        <Heading level={2}>
                          {activeProject.projectTitle || `Project ${activeProject.year}`}
                        </Heading>
                        <Text type="body" color="secondary" as="p">
                          {activeProject.projectDescription || 'Project details coming soon.'}
                        </Text>
                      </VStack>

                      <MetadataList title="Project Details">
                        <MetadataListItem label="Year">
                          {activeProject.year}
                        </MetadataListItem>
                        <MetadataListItem label="Team Members">
                          {String(activeProject.members.length)}
                        </MetadataListItem>
                        <MetadataListItem label="Media Files">
                          {String(activeProject.images.length)}
                        </MetadataListItem>
                      </MetadataList>

                      <HStack gap={2} wrap="wrap">
                        <Button
                          label="Open Full Page"
                          variant="primary"
                          href={`/archive/${activeProject.year}`}
                        />
                      </HStack>
                    </VStack>
                  ) : null}

                  {activeSection === 'team' ? (
                    <VStack gap={4}>
                      <CollapsibleGroup
                        type="single"
                        hasDividers
                        density="balanced"
                        value={mobileAccordionValue}
                        onChange={(next) => {
                          const nextId = typeof next === 'string' ? next : next[0] ?? '';
                          if (!nextId) {
                            setCollapsedMemberId(activeMemberId);
                            return;
                          }
                          setCollapsedMemberId(null);
                          const targetNode = memberNodes.find((node) => node.id === nextId);
                          if (targetNode) {
                            handleSelect(2, targetNode);
                          }
                        }}
                      >
                        {memberNodes.map((memberNode) => (
                          <Collapsible
                            key={memberNode.id}
                            value={memberNode.id}
                            trigger={
                              <HStack as="span" gap={3} vAlign="center" width="100%">
                                <Avatar
                                  src={memberNode.member.photo}
                                  name={memberNode.member.name}
                                  size="sm"
                                  tooltip={false}
                                />
                                <VStack as="span" gap={0} hAlign="start">
                                  <Text type="label">{memberNode.member.name}</Text>
                                  <Text type="supporting" color="secondary">
                                    {memberNode.member.title}
                                  </Text>
                                </VStack>
                              </HStack>
                            }
                          >
                            {(() => {
                              const member = memberNode.member;
                              const bio =
                                member.bio?.trim() ||
                                member.description?.trim() ||
                                FALLBACK_BIO;
                              const major = member.major?.trim();
                              const academicTitle =
                                member.academicTitle?.trim();
                              const linkedinUrl = normalizeExternalUrl(
                                member.linkedin,
                              );
                              const githubUrl = normalizeExternalUrl(
                                member.github,
                              );
                              const hasSocialLinks = Boolean(
                                linkedinUrl || githubUrl,
                              );

                              return (
                                <VStack gap={3} paddingBlockStart={2}>
                                  {member.photo ? (
                                    <VStack maxWidth={220}>
                                      <AspectRatio ratio={4 / 5} fit="cover">
                                        <img
                                          src={member.photo}
                                          alt={`Photo of ${member.name}`}
                                          loading="lazy"
                                          decoding="async"
                                        />
                                      </AspectRatio>
                                    </VStack>
                                  ) : null}

                                  <Text type="body" color="secondary" as="p">
                                    {bio}
                                  </Text>

                                  {major || academicTitle ? (
                                    <MetadataList>
                                      {major ? (
                                        <MetadataListItem label="Major">
                                          {major}
                                        </MetadataListItem>
                                      ) : (
                                        <MetadataListItem label="Academic Title">
                                          {academicTitle}
                                        </MetadataListItem>
                                      )}
                                    </MetadataList>
                                  ) : null}

                                  {hasSocialLinks ? (
                                    <HStack gap={2} wrap="wrap">
                                      {linkedinUrl ? (
                                        <Button
                                          label="LinkedIn"
                                          href={linkedinUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          variant="primary"
                                          size="sm"
                                          icon={
                                            <Icon
                                              icon="social:linkedin"
                                              size="sm"
                                            />
                                          }
                                          endContent={
                                            <Icon
                                              icon="externalLink"
                                              size="sm"
                                            />
                                          }
                                        />
                                      ) : null}
                                      {githubUrl ? (
                                        <Button
                                          label="GitHub"
                                          href={githubUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          variant="primary"
                                          size="sm"
                                          icon={
                                            <Icon
                                              icon="social:github"
                                              size="sm"
                                            />
                                          }
                                          endContent={
                                            <Icon
                                              icon="externalLink"
                                              size="sm"
                                            />
                                          }
                                        />
                                      ) : null}
                                    </HStack>
                                  ) : null}
                                </VStack>
                              );
                            })()}
                          </Collapsible>
                        ))}
                      </CollapsibleGroup>
                    </VStack>
                  ) : null}

                  {activeSection === 'media' && activeMediaNode ? (
                    <VStack gap={4}>
                      <AspectRatio ratio={4 / 3} fit="cover">
                        <img
                          src={activeMediaNode.imageSrc}
                          alt={`${activeMediaNode.year} project media: ${activeMediaNode.fileName}`}
                          loading="lazy"
                          decoding="async"
                        />
                      </AspectRatio>

                      <Heading level={2}>{activeMediaNode.fileName}</Heading>

                      <MetadataList title="Media">
                        <MetadataListItem label="Year">
                          {activeMediaNode.year}
                        </MetadataListItem>
                        <MetadataListItem label="File">
                          {activeMediaNode.fileName}
                        </MetadataListItem>
                      </MetadataList>

                      {mediaNodes.length > 1 ? (
                        <List density="compact" hasDividers edge="outset">
                          {mediaNodes.map((mediaNode) => (
                            <ListItem
                              key={mediaNode.id}
                              label={mediaNode.fileName}
                              startContent={
                                <Icon icon="copy" color="orange" size="sm" />
                              }
                              isSelected={mediaNode.id === activeMediaNode.id}
                              onClick={() => handleSelect(2, mediaNode)}
                            />
                          ))}
                        </List>
                      ) : null}

                      <HStack gap={2} wrap="wrap">
                        <Button
                          label="Open Year Page"
                          variant="secondary"
                          href={`/archive/${activeProject.year}`}
                        />
                      </HStack>
                    </VStack>
                  ) : null}
                </Section>
              </Card>
            ) : null}
          </VStack>
        </Section>
      </StackItem>
    </VStack>
  );
}
