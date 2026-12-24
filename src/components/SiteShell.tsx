import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import 'react-dom/client';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type SVGProps,
} from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Center } from '@astryxdesign/core/Center';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Collapsible } from '@astryxdesign/core/Collapsible';
import { Divider } from '@astryxdesign/core/Divider';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon, type IconName } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Link } from '@astryxdesign/core/Link';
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

type MegaMenuKind = 'project' | 'archive' | 'social';

function OutreachUsersIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      width="1em"
      height="1em"
      aria-hidden="true"
      {...props}
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

const PROJECT_NAV_ITEMS: Array<{
  label: string;
  description: string;
  href: string;
  icon: IconName | ComponentType<SVGProps<SVGSVGElement>>;
}> = [
  {
    label: 'Overview',
    description: '2027 updates, team roster, and sponsors',
    href: '/',
    icon: 'viewColumns',
  },
  {
    label: 'Design & Build',
    description: 'Hull architecture, PTO, and controls',
    href: '/project/design-build',
    icon: 'wrench',
  },
  {
    label: 'Testing',
    description: 'Wave tank trials and benchtop validation',
    href: '/project/testing',
    icon: 'checkDouble',
  },
  {
    label: 'Outreach',
    description: 'STEM workshops and community events',
    href: '/project/outreach',
    icon: OutreachUsersIcon,
  },
];

function isProjectItemActive(activePath: string, href: string): boolean {
  if (href === '/') {
    return activePath === '/' || activePath === '/index.html';
  }
  return (
    activePath === href ||
    activePath === `${href}.html` ||
    activePath === `${href}/`
  );
}

const MOBILE_NAV_SECTIONS_STORAGE_KEY = 'mecc-mobile-nav-sections';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function MobileNavCollapsible({
  trigger,
  isOpen,
  onOpenChange,
  children,
}: {
  trigger: ReactNode;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef(false);

  useIsomorphicLayoutEffect(() => {
    const contentEl = rootRef.current?.querySelector<HTMLElement>(
      '.astryx-collapsible-content',
    );
    const innerEl = contentEl?.firstElementChild as HTMLElement | null;
    if (!contentEl || !innerEl) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (!hasMountedRef.current || prefersReducedMotion) {
      hasMountedRef.current = true;
      contentEl.style.height = isOpen ? 'auto' : '0px';
      contentEl.style.visibility = isOpen ? 'visible' : 'hidden';
      return;
    }

    contentEl.style.visibility = 'visible';

    const startHeight = contentEl.getBoundingClientRect().height;
    const targetHeight = isOpen ? innerEl.scrollHeight : 0;

    if (Math.round(startHeight) === Math.round(targetHeight)) {
      contentEl.style.height = isOpen ? 'auto' : '0px';
      contentEl.style.visibility = isOpen ? 'visible' : 'hidden';
      return;
    }

    contentEl.style.transition = 'none';
    contentEl.style.height = `${startHeight}px`;
    void contentEl.offsetHeight;
    contentEl.style.transition = '';
    contentEl.style.height = `${targetHeight}px`;

    const handleTransitionEnd = (event: TransitionEvent) => {
      if (event.target !== contentEl || event.propertyName !== 'height') {
        return;
      }
      if (isOpen) {
        contentEl.style.height = 'auto';
      } else {
        contentEl.style.visibility = 'hidden';
      }
    };

    contentEl.addEventListener('transitionend', handleTransitionEnd);
    return () => {
      contentEl.removeEventListener('transitionend', handleTransitionEnd);
    };
  }, [isOpen]);

  return (
    <Collapsible
      ref={rootRef}
      className="mecc-mobile-nav-collapsible"
      trigger={trigger}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      {children}
    </Collapsible>
  );
}

function applyDocumentTheme(mode: 'light' | 'dark') {
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.colorScheme = mode;
  document.querySelectorAll<HTMLElement>('[data-astryx-theme]').forEach((el) => {
    el.setAttribute('data-theme', mode);
    el.style.colorScheme = mode;
  });
}

export function SiteShell({
  activePath,
  archiveYears = [],
  children,
}: SiteShellProps) {
  const [activeMenu, setActiveMenu] = useState<MegaMenuKind | null>(null);
  const [renderedMenu, setRenderedMenu] = useState<MegaMenuKind>('project');
  const [isSocialPinned, setIsSocialPinned] = useState(false);
  const [colorMode, setColorMode] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined') {
      const attr = document.documentElement.dataset.theme;
      if (attr === 'light' || attr === 'dark') {
        return attr;
      }
    }
    return 'dark';
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileProjectOpen, setIsMobileProjectOpen] = useState(false);
  const [isMobileArchiveOpen, setIsMobileArchiveOpen] = useState(false);
  const [isMobileSocialOpen, setIsMobileSocialOpen] = useState(false);
  const hasRestoredMobileSectionsRef = useRef(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const closeTimerRef = useRef<number | undefined>(undefined);
  const isSocialPinnedRef = useRef(false);
  const wasMegaOpenRef = useRef(false);
  const measureRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLElement | null>(null);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileDrawerRef = useRef<HTMLElement | null>(null);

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
    applyDocumentTheme(resolved);

    const handleChange = (event: MediaQueryListEvent) => {
      const stored = window.localStorage.getItem('mecc-theme');
      if (stored === 'light' || stored === 'dark') {
        return;
      }
      const next: 'light' | 'dark' = event.matches ? 'dark' : 'light';
      setColorMode(next);
      applyDocumentTheme(next);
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
      applyDocumentTheme(next);
      return next;
    });
  }, []);

  const openMenu = useCallback((menu: MegaMenuKind) => {
    window.clearTimeout(closeTimerRef.current);
    if (menu !== 'social') {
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

  useIsomorphicLayoutEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(MOBILE_NAV_SECTIONS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          project: unknown;
          archive: unknown;
          social: unknown;
        }>;
        if (typeof parsed.project === 'boolean') {
          setIsMobileProjectOpen(parsed.project);
        }
        if (typeof parsed.archive === 'boolean') {
          setIsMobileArchiveOpen(parsed.archive);
        }
        if (typeof parsed.social === 'boolean') {
          setIsMobileSocialOpen(parsed.social);
        }
      }
    } catch {
      // Ignore storage access or parse errors.
    }
    hasRestoredMobileSectionsRef.current = true;
  }, []);

  useEffect(() => {
    if (!hasRestoredMobileSectionsRef.current) {
      return;
    }
    try {
      window.sessionStorage.setItem(
        MOBILE_NAV_SECTIONS_STORAGE_KEY,
        JSON.stringify({
          project: isMobileProjectOpen,
          archive: isMobileArchiveOpen,
          social: isMobileSocialOpen,
        }),
      );
    } catch {
      // Ignore storage access errors.
    }
  }, [isMobileProjectOpen, isMobileArchiveOpen, isMobileSocialOpen]);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const syncMobileDrawerTop = useCallback(() => {
    const headerEl = document.querySelector<HTMLElement>('.astryx-app-shell-header');
    if (!headerEl) {
      return;
    }
    const rect = headerEl.getBoundingClientRect();
    document.documentElement.style.setProperty(
      '--mobile-header-height',
      `${Math.round(rect.height)}px`,
    );
    const drawerEl = mobileDrawerRef.current;
    if (!drawerEl) {
      return;
    }
    const bottom = Math.max(0, Math.round(rect.bottom));
    drawerEl.style.setProperty('--mobile-drawer-top', `${bottom}px`);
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

    const isOpeningFromClosed = activeMenu !== null && !wasMegaOpenRef.current;
    wasMegaOpenRef.current = activeMenu !== null;

    if (isOpeningFromClosed) {
      const anchorEl = anchorRef.current;
      if (anchorEl) {
        anchorEl.style.transitionProperty = 'opacity, transform';
      }
      innerEl.style.transition = 'none';
      syncHeight();
      void innerEl.offsetHeight;
      innerEl.style.transition = '';
      if (anchorEl) {
        anchorEl.style.transitionProperty = '';
      }
    } else {
      syncHeight();
    }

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

  useIsomorphicLayoutEffect(() => {
    syncMobileDrawerTop();
    const headerEl = document.querySelector<HTMLElement>('.astryx-app-shell-header');
    if (!headerEl || typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(syncMobileDrawerTop);
    observer.observe(headerEl);
    return () => {
      observer.disconnect();
    };
  }, [syncMobileDrawerTop]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeImmediately();
      }
    };

    const handleScroll = () => {
      if (document.documentElement.dataset.mobileMenuOpen === 'true') {
        return;
      }
      setIsScrolled(window.scrollY > 64);
      document.documentElement.dataset.mobileScrolled =
        window.scrollY > 8 ? 'true' : 'false';
      closeImmediately();
    };

    handleScroll();
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
      window.clearTimeout(closeTimerRef.current);
      delete document.documentElement.dataset.mobileScrolled;
    };
  }, [closeImmediately]);

  useIsomorphicLayoutEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }
    syncMobileDrawerTop();
  }, [isMobileMenuOpen, syncMobileDrawerTop]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const desktopQuery = window.matchMedia('(min-width: 768px)');
    if (desktopQuery.matches) {
      closeMobileMenu();
      return;
    }

    const scrollY = window.scrollY;
    const previousBodyTop = document.body.style.top;
    const html = document.documentElement;

    html.dataset.mobileMenuOpen = 'true';
    document.body.style.top = scrollY > 0 ? `-${scrollY}px` : '0px';
    syncMobileDrawerTop();

    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        closeMobileMenu();
      }
    };

    const handleDrawerKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMobileMenu();
        mobileMenuTriggerRef.current?.focus();
      }
    };

    desktopQuery.addEventListener('change', handleViewportChange);
    window.addEventListener('keydown', handleDrawerKeyDown);

    return () => {
      delete html.dataset.mobileMenuOpen;
      document.body.style.top = previousBodyTop;
      if (scrollY > 0) {
        const previousScrollBehavior = html.style.scrollBehavior;
        html.style.scrollBehavior = 'auto';
        window.scrollTo(0, scrollY);
        html.style.scrollBehavior = previousScrollBehavior;
      }
      html.dataset.mobileScrolled = scrollY > 8 ? 'true' : 'false';
      desktopQuery.removeEventListener('change', handleViewportChange);
      window.removeEventListener('keydown', handleDrawerKeyDown);
    };
  }, [isMobileMenuOpen, closeMobileMenu, syncMobileDrawerTop]);

  const isProject =
    activePath === '/' ||
    activePath === '/index.html' ||
    activePath === '/project' ||
    activePath === '/project.html' ||
    activePath.startsWith('/project/');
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
        mobileNav={false}
        topNav={
          <TopNav
            label="UNH MECC navigation"
            heading={<TopNavHeading heading="UNH MECC" headingHref="/" />}
            centerContent={
              <>
                <TopNavItem
                  label="Project"
                  href="/"
                  isSelected={isProject}
                  aria-expanded={activeMenu === 'project'}
                  onMouseEnter={() => openMenu('project')}
                  onMouseLeave={scheduleClose}
                >
                  <HStack gap={1} vAlign="center">
                    <Text type="label" color="inherit">Project</Text>
                    <Icon icon="chevronDown" size="sm" color="inherit" />
                  </HStack>
                </TopNavItem>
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
              <HStack gap={2} vAlign="center">
                <Button
                  className="mecc-desktop-contact"
                  label="Contact"
                  variant="primary"
                  size="md"
                  href="/contact"
                  onMouseEnter={closeImmediately}
                />
                <IconButton
                  ref={mobileMenuTriggerRef}
                  className="mecc-mobile-menu-trigger"
                  variant="ghost"
                  size="lg"
                  icon={
                    <svg
                      viewBox="0 0 24 24"
                      width="26"
                      height="26"
                      fill="none"
                      aria-hidden="true"
                      className="mecc-hamburger-svg"
                      data-open={isMobileMenuOpen ? 'true' : 'false'}
                    >
                      <line
                        className="mecc-hamburger-line mecc-hamburger-line-top"
                        x1="4"
                        y1="6"
                        x2="20"
                        y2="6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <line
                        className="mecc-hamburger-line mecc-hamburger-line-middle"
                        x1="4"
                        y1="12"
                        x2="20"
                        y2="12"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <line
                        className="mecc-hamburger-line mecc-hamburger-line-bottom"
                        x1="4"
                        y1="18"
                        x2="20"
                        y2="18"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  }
                  label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                  aria-expanded={isMobileMenuOpen}
                  aria-controls="mecc-mobile-drawer"
                  onClick={() => {
                    closeImmediately();
                    if (isMobileMenuOpen) {
                      closeMobileMenu();
                    } else {
                      syncMobileDrawerTop();
                      setIsMobileMenuOpen(true);
                    }
                  }}
                />
              </HStack>
            }
          />
        }
      >
        <HStack
          as="nav"
          className="mecc-floating-nav"
          data-visible={isScrolled ? 'true' : 'false'}
          aria-label="Floating navigation"
          aria-hidden={!isScrolled || undefined}
          gap={1}
          vAlign="center"
        >
          <HStack className="mecc-floating-nav-links" gap={1} vAlign="center">
            <TopNavItem
              label="Project"
              href="/"
              isSelected={isProject}
              aria-expanded={activeMenu === 'project'}
              tabIndex={isScrolled ? undefined : -1}
              onMouseEnter={() => openMenu('project')}
              onMouseLeave={scheduleClose}
            >
              <HStack gap={1} vAlign="center">
                <Text type="label" color="inherit">Project</Text>
                <Icon icon="chevronDown" size="sm" color="inherit" />
              </HStack>
            </TopNavItem>
            <TopNavItem
              label="Archive"
              href="/archive"
              isSelected={isArchive}
              aria-expanded={activeMenu === 'archive'}
              tabIndex={isScrolled ? undefined : -1}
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
              tabIndex={isScrolled ? undefined : -1}
              onClick={handleSocialClick}
              onMouseEnter={() => openMenu('social')}
              onMouseLeave={scheduleClose}
            >
              <HStack gap={1} vAlign="center">
                <Text type="label" color="inherit">Social</Text>
                <Icon icon="chevronDown" size="sm" color="inherit" />
              </HStack>
            </TopNavItem>
          </HStack>
          <Button
            className="mecc-floating-contact"
            label="Contact"
            variant="primary"
            size="sm"
            href="/contact"
            tabIndex={isScrolled ? undefined : -1}
            onMouseEnter={closeImmediately}
          />
        </HStack>
        <Section
          ref={anchorRef}
          variant="transparent"
          padding={0}
          className="mecc-mega-anchor"
          data-open={activeMenu ? 'true' : 'false'}
          data-floating={isScrolled ? 'true' : 'false'}
          data-menu={renderedMenu}
          aria-hidden={!activeMenu || undefined}
          onMouseEnter={() => window.clearTimeout(closeTimerRef.current)}
          onMouseLeave={scheduleClose}
        >
          <VStack ref={innerRef} className="mecc-mega-panel" gap={0}>
            <VStack ref={measureRef} padding={2} gap={2}>
              <VStack key={renderedMenu} className="mecc-mega-content" gap={0}>
                {renderedMenu === 'project' ? (
                  <Grid columns={2} gap={2}>
                    {PROJECT_NAV_ITEMS.map((item) => (
                      <ClickableCard
                        key={item.href}
                        href={item.href}
                        label={item.label}
                        padding={3}
                      >
                        <HStack gap={2} vAlign="center" wrap="nowrap" height="100%">
                          <Icon icon={item.icon} size="md" color="blue" />
                          <Text type="label" maxLines={1}>{item.label}</Text>
                        </HStack>
                      </ClickableCard>
                    ))}
                  </Grid>
                ) : renderedMenu === 'archive' ? (
                  <HStack gap={2} vAlign="stretch" wrap="nowrap">
                    <StackItem size="fill">
                      <Grid columns={2} gap={2} height="100%">
                        {archiveYears.map((entry) => (
                          <ClickableCard
                            key={entry.year}
                            href={`/archive/${entry.year}`}
                            label={`Open ${entry.year}: ${entry.projectTitle}`}
                            padding={3}
                          >
                            <HStack gap={2} vAlign="center" height="100%">
                              <Icon icon="calendar" size="md" color="blue" />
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
                      <Card padding={3} width={208} height="100%">
                        <VStack gap={3} height="100%" vAlign="between">
                          <VStack gap={1}>
                            <Text type="label">Archive Explorer</Text>
                            <Text type="supporting" color="secondary">
                              Browse all competition years, team rosters, and project media in one interactive explorer.
                            </Text>
                          </VStack>
                          <Button
                            label="Open Explorer"
                            variant="primary"
                            size="sm"
                            href="/archive"
                          />
                        </VStack>
                      </Card>
                    </StackItem>
                  </HStack>
                ) : (
                  <Grid columns={2} gap={2}>
                    <ClickableCard
                      href="https://github.com/UNH-MECC"
                      target="_blank"
                      label="GitHub"
                      padding={3}
                    >
                      <HStack gap={2} vAlign="center" wrap="nowrap" height="100%">
                        <Icon icon="social:github" size="md" color="blue" />
                        <Text type="label" maxLines={1}>GitHub</Text>
                      </HStack>
                    </ClickableCard>
                    <ClickableCard
                      href="https://www.instagram.com/unhmecc"
                      target="_blank"
                      label="Instagram"
                      padding={3}
                    >
                      <HStack gap={2} vAlign="center" wrap="nowrap" height="100%">
                        <Icon icon="social:instagram" size="md" color="blue" />
                        <Text type="label" maxLines={1}>Instagram</Text>
                      </HStack>
                    </ClickableCard>
                  </Grid>
                )}
              </VStack>
            </VStack>
          </VStack>
        </Section>
        <Section
          ref={mobileDrawerRef}
          id="mecc-mobile-drawer"
          role="dialog"
          aria-modal={isMobileMenuOpen || undefined}
          aria-label="Mobile navigation"
          aria-hidden={!isMobileMenuOpen || undefined}
          inert={!isMobileMenuOpen}
          variant="transparent"
          padding={0}
          className="mecc-mobile-drawer"
          data-open={isMobileMenuOpen ? 'true' : 'false'}
        >
          <VStack
            gap={0}
            paddingInline={4}
            paddingBlockStart={0}
            paddingBlockEnd={4}
            vAlign="between"
            className="mecc-mobile-drawer-body"
            as="nav"
            aria-label="Mobile navigation links"
          >
            <VStack gap={0} className="mecc-mobile-nav-sections">
              <MobileNavCollapsible
                trigger={
                  <Text type="label" size="lg" color={isProject ? 'accent' : 'primary'}>
                    Project
                  </Text>
                }
                isOpen={isMobileProjectOpen}
                onOpenChange={setIsMobileProjectOpen}
              >
                <VStack
                  gap={1}
                  paddingBlockEnd={3}
                  className="mecc-mobile-nav-list"
                >
                  {PROJECT_NAV_ITEMS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      label={item.label}
                      display="block"
                      color={
                        isProjectItemActive(activePath, item.href)
                          ? 'accent'
                          : 'primary'
                      }
                      className="mecc-mobile-nav-link"
                      onClick={closeMobileMenu}
                    >
                      <VStack gap={0.5}>
                        <Text
                          type="label"
                          size="base"
                          color="inherit"
                          className="mecc-mobile-nav-sub-title"
                        >
                          {item.label}
                        </Text>
                        <Text
                          type="supporting"
                          size="sm"
                          color="secondary"
                          className="mecc-mobile-nav-sub-desc"
                        >
                          {item.description}
                        </Text>
                      </VStack>
                    </Link>
                  ))}
                </VStack>
              </MobileNavCollapsible>

              <Divider />

              <MobileNavCollapsible
                trigger={
                  <Text type="label" size="lg" color={isArchive ? 'accent' : 'primary'}>
                    Archive
                  </Text>
                }
                isOpen={isMobileArchiveOpen}
                onOpenChange={setIsMobileArchiveOpen}
              >
                <VStack
                  gap={1}
                  paddingBlockEnd={3}
                  className="mecc-mobile-nav-list"
                >
                  <Link
                    href="/archive"
                    label="Archive Explorer"
                    display="block"
                    color={
                      activePath === '/archive' ||
                      activePath === '/archive.html' ||
                      activePath === '/archive/'
                        ? 'accent'
                        : 'primary'
                    }
                    className="mecc-mobile-nav-link"
                    onClick={closeMobileMenu}
                  >
                    <VStack gap={0.5}>
                      <Text
                        type="label"
                        size="base"
                        color="inherit"
                        className="mecc-mobile-nav-sub-title"
                      >
                        Archive Explorer
                      </Text>
                      <Text
                        type="supporting"
                        size="sm"
                        color="secondary"
                        className="mecc-mobile-nav-sub-desc"
                      >
                        Browse all competition years, rosters, and media
                      </Text>
                    </VStack>
                  </Link>
                  {archiveYears.map((entry) => (
                    <Link
                      key={entry.year}
                      href={`/archive/${entry.year}`}
                      label={`Open ${entry.year}: ${entry.projectTitle}`}
                      display="block"
                      color={
                        isProjectItemActive(activePath, `/archive/${entry.year}`)
                          ? 'accent'
                          : 'primary'
                      }
                      className="mecc-mobile-nav-link"
                      onClick={closeMobileMenu}
                    >
                      <VStack gap={0.5}>
                        <Text
                          type="label"
                          size="base"
                          color="inherit"
                          className="mecc-mobile-nav-sub-title"
                        >
                          {entry.year}
                        </Text>
                        <Text
                          type="supporting"
                          size="sm"
                          color="secondary"
                          className="mecc-mobile-nav-sub-desc"
                        >
                          {entry.projectTitle}
                        </Text>
                      </VStack>
                    </Link>
                  ))}
                </VStack>
              </MobileNavCollapsible>

              <Divider />

              <MobileNavCollapsible
                trigger={<Text type="label" size="lg">Social</Text>}
                isOpen={isMobileSocialOpen}
                onOpenChange={setIsMobileSocialOpen}
              >
                <VStack
                  gap={1}
                  paddingBlockEnd={3}
                  className="mecc-mobile-nav-list"
                >
                  <Link
                    href="https://github.com/UNH-MECC"
                    label="GitHub"
                    target="_blank"
                    rel="noopener noreferrer"
                    display="block"
                    color="primary"
                    className="mecc-mobile-nav-link"
                    onClick={closeMobileMenu}
                  >
                    <VStack gap={0.5}>
                      <Text
                        type="label"
                        size="base"
                        color="inherit"
                        className="mecc-mobile-nav-sub-title"
                      >
                        GitHub
                      </Text>
                      <Text
                        type="supporting"
                        size="sm"
                        color="secondary"
                        className="mecc-mobile-nav-sub-desc"
                      >
                        Code & competition respositories
                      </Text>
                    </VStack>
                  </Link>
                  <Link
                    href="https://www.instagram.com/unhmecc"
                    label="Instagram"
                    target="_blank"
                    rel="noopener noreferrer"
                    display="block"
                    color="primary"
                    className="mecc-mobile-nav-link"
                    onClick={closeMobileMenu}
                  >
                    <VStack gap={0.5}>
                      <Text
                        type="label"
                        size="base"
                        color="inherit"
                        className="mecc-mobile-nav-sub-title"
                      >
                        Instagram
                      </Text>
                      <Text
                        type="supporting"
                        size="sm"
                        color="secondary"
                        className="mecc-mobile-nav-sub-desc"
                      >
                        Team updates & competition photos
                      </Text>
                    </VStack>
                  </Link>
                </VStack>
              </MobileNavCollapsible>
            </VStack>

            <VStack gap={0} paddingBlockStart={6} className="mecc-mobile-nav-footer">
              <Button
                label="Contact"
                variant="primary"
                size="lg"
                width="100%"
                href="/contact"
                onClick={closeMobileMenu}
              />
            </VStack>
          </VStack>
        </Section>
        <VStack gap={0} vAlign="between" className="mecc-shell-body">
          <StackItem size="fill" as={HStack} className="mecc-main-frame">
            <Center
              axis="horizontal"
              paddingInline={6}
              width="100%"
              className="mecc-shell-center"
            >
              <Section
                variant="transparent"
                maxWidth={1200}
                width="100%"
                height="100%"
                padding={0}
                className="mecc-shell-main"
              >
                {children}
              </Section>
            </Center>
          </StackItem>
          <Section variant="transparent" padding={0}>
            <Center
              axis="horizontal"
              paddingInline={6}
              width="100%"
              className="mecc-shell-center"
            >
              <Section
                variant="transparent"
                maxWidth={1200}
                width="100%"
                padding={6}
                dividers={['top']}
                className="mecc-footer-section"
              >
                <HStack
                  as="footer"
                  gap={4}
                  hAlign="between"
                  vAlign="center"
                  className="mecc-footer-row"
                >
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
