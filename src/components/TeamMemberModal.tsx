import { useEffect, useLayoutEffect, useRef, type TouchEvent } from 'react';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Button } from '@astryxdesign/core/Button';
import { Dialog } from '@astryxdesign/core/Dialog';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Layout, LayoutContent } from '@astryxdesign/core/Layout';
import { Section } from '@astryxdesign/core/Section';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { TeamMember } from './HomePage';
import '../styles/team-modal.css';

export interface TeamMemberModalProps {
  member: TeamMember | null;
  onClose: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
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

function formatAcademicSummary(
  major?: string,
  graduationYear?: string,
): string | undefined {
  const cleanMajor = major?.trim();
  const cleanYear = graduationYear?.trim();
  const formattedYear = cleanYear
    ? /^\d{4}$/.test(cleanYear)
      ? `Class of ${cleanYear}`
      : cleanYear
    : undefined;

  if (cleanMajor && formattedYear) {
    return `${cleanMajor} · ${formattedYear}`;
  }
  return cleanMajor || formattedYear;
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function TeamMemberModal({
  member,
  onClose,
  onPrevious,
  onNext,
}: TeamMemberModalProps) {
  const isOpen = member !== null;
  const modalContainerRef = useRef<HTMLElement | null>(null);
  const leftRef = useRef<HTMLElement | null>(null);
  const bioRef = useRef<HTMLParagraphElement | null>(null);
  const actionsRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const swipeDirRef = useRef<'next' | 'prev' | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      swipeDirRef.current = null;
      return;
    }

    const modalEl = modalContainerRef.current;
    if (!modalEl) return;

    const syncHeight = () => {
      const layoutContent = modalEl.querySelector<HTMLElement>('.astryx-layout-content');
      const contentStyle = layoutContent ? window.getComputedStyle(layoutContent) : null;
      const padY = contentStyle
        ? (parseFloat(contentStyle.paddingTop) || 0) +
          (parseFloat(contentStyle.paddingBottom) || 0)
        : 0;
      const leftH = leftRef.current?.offsetHeight ?? 0;
      const bioH = bioRef.current?.offsetHeight ?? 0;
      const actionsH = actionsRef.current ? actionsRef.current.offsetHeight + 16 : 0;
      const rightH = bioH + actionsH;
      const contentH =
        window.innerWidth >= 768
          ? Math.max(leftH, rightH)
          : leftH + rightH + 16;
      const maxAllowed = window.innerHeight - 32;
      const naturalHeight = Math.ceil(contentH + padY);
      const nextHeight = Math.min(naturalHeight, maxAllowed);
      modalEl.dataset.overflowing = naturalHeight > maxAllowed ? 'true' : 'false';
      modalEl.style.setProperty('--modal-height', `${nextHeight}px`);
    };

    if (!wasOpenRef.current) {
      modalEl.style.transition = 'none';
      syncHeight();
      void modalEl.offsetHeight;
      modalEl.style.transition = '';
      wasOpenRef.current = true;
    } else {
      syncHeight();
    }

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(syncHeight);
    if (leftRef.current) observer.observe(leftRef.current);
    if (bioRef.current) observer.observe(bioRef.current);
    return () => {
      observer.disconnect();
    };
  }, [isOpen, member?.name]);

  useEffect(() => {
    if (!isOpen) return;
    const rafId = window.requestAnimationFrame(() => {
      modalContainerRef.current?.focus({ preventScroll: true });
    });
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const navigate =
        event.key === 'ArrowLeft'
          ? onPrevious
          : event.key === 'ArrowRight'
            ? onNext
            : undefined;
      if (!navigate) return;

      event.preventDefault();
      if (
        !(document.activeElement instanceof HTMLElement) ||
        document.activeElement.closest('.mecc-team-modal-close') ||
        !modalContainerRef.current?.contains(document.activeElement)
      ) {
        modalContainerRef.current?.focus({ preventScroll: true });
      }
      swipeDirRef.current = event.key === 'ArrowRight' ? 'next' : 'prev';
      navigate();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onPrevious, onNext]);
  const bio =
    member?.bio?.trim() || member?.description?.trim() || FALLBACK_BIO;
  const academicSummary =
    member?.academicTitle?.trim() ||
    formatAcademicSummary(member?.major, member?.graduationYear);
  const linkedinUrl = normalizeExternalUrl(member?.linkedin);
  const githubUrl = normalizeExternalUrl(member?.github);
  const hasSocialLinks = Boolean(linkedinUrl || githubUrl);

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    if (event.touches.length === 1) {
      const touch = event.touches[0];
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    } else {
      touchStartRef.current = null;
    }
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || event.changedTouches.length !== 1) return;

    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) {
        swipeDirRef.current = 'next';
        onNext?.();
      } else {
        swipeDirRef.current = 'prev';
        onPrevious?.();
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
      width="min(680px, calc(100vw - var(--spacing-6)))"
      maxHeight="calc(100svh - var(--spacing-8))"
      padding={0}
      className="mecc-team-dialog"
      aria-label={
        member ? `${member.name} — ${member.title}` : 'Team member details'
      }
    >
      {member ? (
        <VStack
          ref={modalContainerRef}
          tabIndex={-1}
          className="mecc-team-modal-inner"
          data-swipe-dir={swipeDirRef.current ?? undefined}
          gap={0}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
        >
          <HStack className="mecc-team-modal-close" gap={0}>
            <IconButton
              icon={<Icon icon="close" size="sm" />}
              label="Close"
              variant="ghost"
              size="sm"
              onClick={onClose}
            />
          </HStack>

          <Layout
            padding={5}
            content={
              <LayoutContent padding={5} isScrollable>
                <Grid
                  columns={2}
                  gap={6}
                  align="stretch"
                  className="mecc-team-modal-grid"
                >
                  <VStack
                    key={member.name}
                    ref={leftRef}
                    gap={3}
                    className="mecc-team-modal-left mecc-team-modal-content"
                  >
                    {member.photo ? (
                      <Section
                        variant="transparent"
                        padding={0}
                        width="100%"
                        className="mecc-team-modal-photo"
                      >
                        <AspectRatio ratio={4 / 5} fit="cover">
                          <img
                            src={member.photo}
                            alt={`Photo of ${member.name}`}
                            decoding="async"
                          />
                        </AspectRatio>
                      </Section>
                    ) : (
                      <Avatar
                        name={member.name}
                        size={96}
                        shape="rounded"
                        tooltip={false}
                      />
                    )}

                    <VStack gap={1}>
                      <Heading level={2}>{member.name}</Heading>
                      <Text type="supporting" color="secondary">
                        {member.title}
                      </Text>
                      {academicSummary ? (
                        <Text type="supporting" size="xsm" color="secondary">
                          {academicSummary}
                        </Text>
                      ) : null}
                    </VStack>
                  </VStack>

                  <VStack
                    gap={4}
                    height="100%"
                    vAlign="between"
                    className="mecc-team-modal-right"
                  >
                    <Text
                      key={member.name}
                      ref={bioRef}
                      type="body"
                      color="secondary"
                      as="p"
                      className="mecc-team-modal-content"
                    >
                      {bio}
                    </Text>

                    {hasSocialLinks ? (
                      <HStack ref={actionsRef} gap={3} wrap="wrap">
                        {linkedinUrl ? (
                          <Button
                            label="LinkedIn"
                            href={linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="primary"
                            size="sm"
                            icon={<Icon icon="social:linkedin" size="sm" />}
                            endContent={<Icon icon="externalLink" size="sm" />}
                          />
                        ) : null}
                        <Button
                          className="mecc-team-modal-social-btn"
                          data-visible={githubUrl ? 'true' : 'false'}
                          label="GitHub"
                          href={githubUrl ?? '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={githubUrl ? undefined : -1}
                          aria-hidden={!githubUrl || undefined}
                          variant="primary"
                          size="sm"
                          icon={<Icon icon="social:github" size="sm" />}
                          endContent={<Icon icon="externalLink" size="sm" />}
                        />
                      </HStack>
                    ) : null}
                  </VStack>
                  </Grid>
              </LayoutContent>
            }
          />
        </VStack>
      ) : null}
    </Dialog>
  );
}
