import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import 'react-dom/client';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Center } from '@astryxdesign/core/Center';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Section } from '@astryxdesign/core/Section';
import { StackItem } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { Theme } from '@astryxdesign/core/theme';
import {
  TopNav,
  TopNavHeading,
  TopNavItem,
} from '@astryxdesign/core/TopNav';
import { VStack } from '@astryxdesign/core/VStack';
import { defaultThemeSlug, themes } from '../astryx-themes';

export interface SiteShellProps {
  activePath: string;
  archiveYears?: Array<{ year: string; projectTitle: string }>;
  children: ReactNode;
}

type MegaMenuKind = 'archive' | 'social';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function SiteShell({
  activePath,
  archiveYears = [],
  children,
}: SiteShellProps) {
  const [activeMenu, setActiveMenu] = useState<MegaMenuKind | null>(null);
  const [renderedMenu, setRenderedMenu] = useState<MegaMenuKind>('archive');
  const [isSocialPinned, setIsSocialPinned] = useState(false);
  const [colorMode, setColorMode] = useState<'light' | 'dark'>('dark');
  const closeTimerRef = useRef<number | undefined>(undefined);
  const isSocialPinnedRef = useRef(false);
  const measureRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const saved = window.localStorage.getItem('mecc-theme');
    const resolved: 'light' | 'dark' =
      saved === 'light' || saved === 'dark'
        ? saved
        : mediaQuery.matches
          ? 'dark'
          : 'light';
    setColorMode(resolved);
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;

    const handleChange = (event: MediaQueryListEvent) => {
      const stored = window.localStorage.getItem('mecc-theme');
      if (stored === 'light' || stored === 'dark') {
        return;
      }
      const next: 'light' | 'dark' = event.matches ? 'dark' : 'light';
      setColorMode(next);
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  const toggleColorMode = useCallback(() => {
    setColorMode((prev) => {
      const next: 'light' | 'dark' = prev === 'dark' ? 'light' : 'dark';
      window.localStorage.setItem('mecc-theme', next);
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
      return next;
    });
  }, []);

  const openMenu = useCallback((menu: MegaMenuKind) => {
    window.clearTimeout(closeTimerRef.current);
    if (menu === 'archive') {
      isSocialPinnedRef.current = false;
      setIsSocialPinned(false);
    }
    setRenderedMenu(menu);
    setActiveMenu(menu);
  }, []);

  const scheduleClose = useCallback(() => {
    window.clearTimeout(closeTimerRef.current);
    if (isSocialPinnedRef.current) {
      return;
    }
    closeTimerRef.current = window.setTimeout(() => {
      setActiveMenu(null);
    }, 120);
  }, []);

  const closeImmediately = useCallback(() => {
    window.clearTimeout(closeTimerRef.current);
    isSocialPinnedRef.current = false;
    setIsSocialPinned(false);
    setActiveMenu(null);
  }, []);

  const handleSocialClick = useCallback(() => {
    if (isSocialPinnedRef.current) {
      isSocialPinnedRef.current = false;
      setIsSocialPinned(false);
      closeImmediately();
      return;
    }
    window.clearTimeout(closeTimerRef.current);
    isSocialPinnedRef.current = true;
    setIsSocialPinned(true);
    setRenderedMenu('social');
    setActiveMenu('social');
  }, [closeImmediately]);

  useIsomorphicLayoutEffect(() => {
    const measureEl = measureRef.current;
    const innerEl = innerRef.current;
    if (!measureEl || !innerEl) {
      return;
    }

    const syncHeight = () => {
      innerEl.style.setProperty('--mega-height', `${measureEl.offsetHeight}px`);
    };

    syncHeight();

    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(syncHeight);
    observer.observe(measureEl);
    return () => {
      observer.disconnect();
    };
  }, [renderedMenu, activeMenu]);

  useEffect(() => {
    if (!isSocialPinned) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        !target.closest('.mecc-mega-anchor') &&
        !target.closest('[data-social-trigger]')
      ) {
        closeImmediately();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isSocialPinned, closeImmediately]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeImmediately();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', closeImmediately, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', closeImmediately);
      window.clearTimeout(closeTimerRef.current);
    };
  }, [closeImmediately]);

  const isArchive =
    activePath === '/archive' ||
    activePath === '/archive.html' ||
    activePath.startsWith('/archive/');
  const isContact =
    activePath === '/contact' ||
    activePath === '/contact.html' ||
    activePath.startsWith('/contact/');

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={colorMode}>
      <AppShell
        height="auto"
        variant="surface"
        topNav={
          <TopNav
            label="UNH MECC navigation"
            heading={<TopNavHeading heading="UNH MECC" headingHref="/" />}
            centerContent={
              <>
                <TopNavItem
                  label="Overview"
                  href="/"
                  isSelected={!isArchive && !isContact}
                  onMouseEnter={closeImmediately}
                />
                <TopNavItem
                  label="Archive"
                  href="/archive"
                  isSelected={isArchive}
                  aria-expanded={activeMenu === 'archive'}
                  onMouseEnter={() => openMenu('archive')}
                  onMouseLeave={scheduleClose}
                >
                  <HStack gap={1} vAlign="center">
                    <Text type="label" color="inherit">Archive</Text>
                    <Icon icon="chevronDown" size="sm" color="inherit" />
                  </HStack>
                </TopNavItem>
                <TopNavItem
                  label="Social"
                  data-social-trigger=""
                  aria-expanded={activeMenu === 'social'}
                  onClick={handleSocialClick}
                  onMouseEnter={() => openMenu('social')}
                  onMouseLeave={scheduleClose}
                >
                  <HStack gap={1} vAlign="center">
                    <Text type="label" color="inherit">Social</Text>
                    <Icon icon="chevronDown" size="sm" color="inherit" />
                  </HStack>
                </TopNavItem>
              </>
            }
            endContent={
              <Button
                label="Contact"
                variant="primary"
                size="md"
                href="/contact"
                onMouseEnter={closeImmediately}
              />
            }
          />
        }
      >
        <Section
          variant="transparent"
          padding={0}
          className="mecc-mega-anchor"
          data-open={activeMenu ? 'true' : 'false'}
          aria-hidden={!activeMenu || undefined}
          onMouseEnter={() => window.clearTimeout(closeTimerRef.current)}
          onMouseLeave={scheduleClose}
        >
          <VStack className="mecc-mega-outer" gap={0}>
            <VStack ref={innerRef} className="mecc-mega-inner" gap={0}>
              <VStack ref={measureRef} padding={3} gap={3}>
                {renderedMenu === 'archive' ? (
                  <HStack gap={3} vAlign="stretch" wrap="wrap">
                    <StackItem size="fill">
                      <Grid columns={2} gap={3} height="100%">
                        {archiveYears.map((entry) => (
                          <ClickableCard
                            key={entry.year}
                            href={`/archive/${entry.year}`}
                            label={`Open ${entry.year}: ${entry.projectTitle}`}
                            padding={4}
                          >
                            <HStack gap={3} vAlign="center" height="100%">
                              <Icon icon="calendar" size="md" color="secondary" />
                              <VStack gap={0.5}>
                                <Text type="label">{entry.year}</Text>
                                <Text type="supporting" color="secondary">
                                  {entry.projectTitle}
                                </Text>
                              </VStack>
                            </HStack>
                          </ClickableCard>
                        ))}
                      </Grid>
                    </StackItem>
                    <StackItem size="static">
                      <Card padding={4} width={240} height="100%">
                        <VStack gap={3} height="100%" vAlign="between">
                          <VStack gap={1}>
                            <Text type="label">Archive Explorer</Text>
                            <Text type="supporting" color="secondary">
                              Browse all competition years, team rosters, and project media in one interactive explorer.
                            </Text>
                          </VStack>
                          <Button
                            label="Open Explorer"
                            variant="secondary"
                            size="sm"
                            href="/archive"
                          />
                        </VStack>
                      </Card>
                    </StackItem>
                  </HStack>
                ) : (
                  <Grid columns={2} gap={3}>
                    <ClickableCard
                      href="https://github.com/UNH-MECC"
                      label="GitHub: Code & competition repositories"
                      padding={4}
                    >
                      <HStack gap={3} vAlign="center">
                        <Icon icon="social:github" size="md" color="secondary" />
                        <VStack gap={0.5}>
                          <Text type="label">GitHub</Text>
                          <Text type="supporting" color="secondary">
                            Code & competition repositories
                          </Text>
                        </VStack>
                      </HStack>
                    </ClickableCard>
                    <ClickableCard
                      href="https://www.instagram.com/unhmecc"
                      label="Instagram: Team updates & competition photos"
                      padding={4}
                    >
                      <HStack gap={3} vAlign="center">
                        <Icon icon="social:instagram" size="md" color="secondary" />
                        <VStack gap={0.5}>
                          <Text type="label">Instagram</Text>
                          <Text type="supporting" color="secondary">
                            Team updates & competition photos
                          </Text>
                        </VStack>
                      </HStack>
                    </ClickableCard>
                  </Grid>
                )}
              </VStack>
            </VStack>
          </VStack>
        </Section>
        <VStack gap={0} minHeight="100vh" vAlign="between">
          <StackItem size="fill" as={HStack} className="mecc-main-frame">
            <Center axis="horizontal" paddingInline={6} width="100%">
              <Section
                variant="transparent"
                maxWidth={1040}
                width="100%"
                height="100%"
                padding={0}
              >
                {children}
              </Section>
            </Center>
          </StackItem>
          <Section variant="transparent" padding={0} dividers={['top']}>
            <Center axis="horizontal" paddingInline={6} width="100%">
              <Section
                variant="transparent"
                maxWidth={1040}
                width="100%"
                padding={6}
                dividers={['start', 'end']}
              >
                <HStack as="footer" gap={4} hAlign="between" vAlign="center">
                  <Text type="supporting" color="secondary">
                    © 2026 Miles Zelasko
                  </Text>
                  <IconButton
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={colorMode === 'dark' ? 'theme:sun' : 'theme:moon'} size="sm" />}
                    label={colorMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                    tooltip={colorMode === 'dark' ? 'Light mode' : 'Dark mode'}
                    onClick={toggleColorMode}
                  />
                </HStack>
              </Section>
            </Center>
          </Section>
        </VStack>
      </AppShell>
    </Theme>
  );
}
