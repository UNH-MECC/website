import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import { useEffect, useLayoutEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Center } from '@astryxdesign/core/Center';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { Theme } from '@astryxdesign/core/theme';
import { VStack } from '@astryxdesign/core/VStack';
import { defaultThemeSlug, themes } from '../astryx-themes';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function NotFoundPage() {
  const [colorMode, setColorMode] = useState<'light' | 'dark'>('dark');

  useIsomorphicLayoutEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem('mecc-theme');
    } catch {
      saved = null;
    }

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
      let stored: string | null = null;
      try {
        stored = window.localStorage.getItem('mecc-theme');
      } catch {
        stored = null;
      }
      if (stored === 'light' || stored === 'dark') {
        return;
      }
      const next: 'light' | 'dark' = event.matches ? 'dark' : 'light';
      setColorMode(next);
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={colorMode}>
      <Center axis="both" minHeight="100vh" padding={6}>
        <VStack gap={6} hAlign="center">
          <VStack gap={2} hAlign="center">
            <Heading level={1} justify="center">
              Oops, that&apos;s awkward...
            </Heading>
            <Text type="body" color="secondary" justify="center" as="p">
              Let&apos;s get you back to where you&apos;re supposed to be.
            </Text>
          </VStack>
          <HStack gap={3} wrap="wrap" hAlign="center">
            <Button label="Overview" variant="primary" href="/" />
            <Button label="Archive Explorer" variant="secondary" href="/archive" />
            <Button label="Contact" variant="ghost" href="/contact" />
          </HStack>
        </VStack>
      </Center>
    </Theme>
  );
}
