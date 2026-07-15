'use client'
import '@mantine/core/styles.layer.css';
import '@mantine/dates/styles.layer.css';
import '@mantine/charts/styles.layer.css';
import 'mantine-datatable/styles.layer.css';
import './layout.css'

import { useEffect, useState } from 'react';
import { ColorSchemeScript, MantineProvider, createTheme, Container, Group, Burger, mergeMantineTheme, DEFAULT_THEME, Badge, Text, AppShell, Menu, Button, virtualColor, colorsTuple } from '@mantine/core';
import { useDisclosure, useLocalStorage } from '@mantine/hooks';
import classes from './HeaderSimple.module.css';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { createContext } from 'react';
import * as api from '@/app/api';
import { generateColors } from '@mantine/colors-generator';

const themeOverride = createTheme({
  primaryColor: "violet",
  defaultGradient: {
    from: 'blue',
    to: 'violet',
    deg: 45,
  },
  colors: {
    primary: generateColors("#7950f2"),
  },
  autoContrast: true,
  defaultRadius: "md"
});

export const theme = mergeMantineTheme(DEFAULT_THEME, themeOverride)

export type CollapseContext = { 
  filtersOpened: boolean, 
  toggleFilters: () => void, 
  openFilters: () => void,
  closeFilters: () => void, 
  analyticsOpened: boolean, 
  toggleAnalytics: () => void,
  openAnalytics: () => void,
  closeAnalytics: () => void,
}
export const PageContext = createContext<CollapseContext | null>(null);

export default function RootLayout({ children, }: Readonly<{ children: React.ReactNode }>) {
  const path = usePathname()
  const [filtersOpen, setFiltersOpen] = useLocalStorage({ key: "filters_open", defaultValue: false })
  const [filtersOpened, { open: openFilters, close: closeFilters, toggle: toggleFilters }] = useDisclosure(filtersOpen);
  const [analyticsOpen, setAnalyticsOpen] = useLocalStorage({ key: "analytics_open", defaultValue: false })
  const [analyticsOpened, { open: openAnalytics, close: closeAnalytics, toggle: toggleAnalytics }] = useDisclosure(analyticsOpen);

  function storeAndToggleFilters() {
    toggleFilters()
    setFiltersOpen(!filtersOpened)
  }

  function storeAndToggleAnalytics() {
    toggleAnalytics()
    setAnalyticsOpen(!analyticsOpened)
  }

  useEffect(() => {
    if (path != "/") {
      closeFilters()
    } else {
      localStorage["filters_open"] && JSON.parse(localStorage["filters_open"]) ? openFilters() : closeFilters()
    }
  }, [path, openFilters, closeFilters])

  useEffect(() => {
    if (path != "/") {
      closeAnalytics()
    } else {
      localStorage["analytics_open"] && JSON.parse(localStorage["analytics_open"]) ? openAnalytics() : closeAnalytics()
    }
  }, [path, openAnalytics, closeAnalytics])

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ColorSchemeScript defaultColorScheme='auto' />
      </head>
      <body>
        <MantineProvider theme={theme} defaultColorScheme='auto'>
          <AppShell
            header={{ height: "3.5rem", collapsed: false, offset: true }}
            navbar={{ width: 300, breakpoint: 'sm', collapsed: { desktop: !filtersOpened, mobile: !filtersOpened } }}
            aside={{ width: 500, breakpoint: 'sm', collapsed: { desktop: !analyticsOpened, mobile: !analyticsOpened } }}
          >
            {Navbar()}
            <PageContext.Provider value={{ 
                filtersOpened: filtersOpened, toggleFilters: storeAndToggleFilters, openFilters: openFilters, closeFilters: closeFilters,
                analyticsOpened: analyticsOpened, toggleAnalytics: storeAndToggleAnalytics, openAnalytics: openAnalytics, closeAnalytics: closeAnalytics,
              }}>
              {children}
            </PageContext.Provider>
          </AppShell>
        </MantineProvider>
      </body>
    </html>
  );
}

export function Navbar() {
  const { push } = useRouter();
  const pathname = usePathname();
  const links = [
    { link: '/', label: 'Home' },
    { link: '/catalog', label: 'Catalog' },
    { link: '/item/create', label: 'Create' },
  ];
  const [userName, setUserName] = useState("")
  const [isAdmin, setIsAdmin] = useState(false)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)

  useEffect(() => {
    api.getCurrentUser().then((user) => {
      setUserName(user.display_name || user.email)
      setIsAdmin(user.is_admin)
    }).catch(() => {
      if (pathname !== '/login' && pathname !== '/register') {
        push('/login')
      }
    }).finally(() => {
      setIsCheckingAuth(false)
    })
  }, [push, pathname])

  const [opened, { toggle }] = useDisclosure(false);
  const [active, setActive] = useState(pathname);

  const items = links.map((link) => (
    <Link
      key={link.label}
      href={link.link}
      className={classes.link}
      data-active={active === link.link || undefined}
      onClick={(event) => {
        setActive(link.link);
      }}
    >
      {link.label}
    </Link>
  ));

  function redirectRegister() {
    push('/login')
  }

  function reload() {
    sessionStorage.clear()
    window.location.reload()
  }

  function logout() {
    api.clearAuthToken()
    setUserName("")
    push('/login')
  }

  if (isCheckingAuth) {
    var user = (
      <div>
        {/* Placeholder to prevent layout shift */}
        <div style={{ width: '80px', height: '36px' }}></div>
      </div>
    )
  } else if (userName) {
    var user = (
      <Menu shadow="md" trigger="click-hover">
        <Menu.Target>
          <div>
            <Text span visibleFrom="xs" right={0} mr="md">{userName}</Text>
            <Text span hiddenFrom="xs">{userName}</Text>
          </div>
        </Menu.Target>

        <Menu.Dropdown>
          {isAdmin && (
            <Menu.Item onClick={() => push('/admin')}>
              Admin
            </Menu.Item>
          )}
          <Menu.Item onClick={reload}>
            Refresh Data
          </Menu.Item>
          <Menu.Item onClick={logout}>
            Log out
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    )
  } else {
    var user = (
      <div>
        <Button variant="subtle" visibleFrom="xs" right={0} onClick={redirectRegister}>Login / Register</Button>
        <Button variant="subtle" hiddenFrom="xs" onClick={redirectRegister}>Login / Register</Button>
      </div>
    )
  }

  return (
    <AppShell.Header>
      <Container size="md" className={classes.inner}>
        <Text variant="gradient" size="xl" fw="bold">KinkDB</Text>
        <Group gap={5} mx="auto">
          {items}
        </Group>
        {/* <Burger opened={opened} onClick={toggle} hiddenFrom="xs" size="sm" /> */}
        {user}
      </Container>
    </AppShell.Header>
  );
}
