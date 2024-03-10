'use client'
import '@mantine/core/styles.layer.css';
import 'mantine-datatable/styles.layer.css';
import './layout.css'

import { useState } from 'react';
import { ColorSchemeScript, MantineProvider, createTheme, Container, Group, Burger, mergeMantineTheme, DEFAULT_THEME, Badge, Text, AppShell } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import classes from './HeaderSimple.module.css';
import { usePathname } from 'next/navigation';
import { createContext } from 'react';

const themeOverride = createTheme({
  primaryColor: "violet",
  defaultGradient: {
    from: 'blue',
    to: 'violet',
    deg: 45,
  },
  defaultRadius: "md"
});

export const theme = mergeMantineTheme(DEFAULT_THEME, themeOverride)

export type CollapseContext = {opened: boolean, toggle: () => void}
export const PageContext = createContext<CollapseContext| null>(null);

export default function RootLayout({ children, }: Readonly<{ children: React.ReactNode }>) {
  const [opened, { toggle }] = useDisclosure();
  
  return (
    <html lang="en">
      <head>
        <ColorSchemeScript defaultColorScheme='auto' />
      </head>
      <body>
        <MantineProvider theme={theme} defaultColorScheme='auto'>
          <AppShell 
            header={{ height: "3.5rem", collapsed: false, offset: true }}
            navbar={{ width: 300, breakpoint: 'md', collapsed: { desktop: !opened, mobile: !opened } }}
          >
            {Navbar()}
            <PageContext.Provider value={{opened: opened, toggle: toggle}}>{children}</PageContext.Provider>
          </AppShell>
        </MantineProvider>
      </body>
    </html>
  );
}

export function Navbar() {
  const links = [
    { link: '/', label: 'Home' },
    { link: '/create', label: 'Create' },
  ];

  const [opened, { toggle }] = useDisclosure(false);
  const [active, setActive] = useState(usePathname());

  const items = links.map((link) => (
    <a
      key={link.label}
      href={link.link}
      className={classes.link}
      data-active={active === link.link || undefined}
      onClick={(event) => {
        setActive(link.link);
      }}
    >
      {link.label}
    </a>
  ));

  return (
    <AppShell.Header>
      <Container size="md" className={classes.inner}>
        <Text variant="gradient" size="xl" fw="bold">KinkDB</Text>
        <Group gap={5} visibleFrom="xs" mx="auto">
          {items}
        </Group>
        <Burger opened={opened} onClick={toggle} hiddenFrom="xs" size="sm" />
      </Container>
    </AppShell.Header>
  );
}
