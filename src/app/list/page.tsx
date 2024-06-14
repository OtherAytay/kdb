'use client'

import { AppShell, Card, Container, Text, Title, useComputedColorScheme } from "@mantine/core"

export default function Home() {
    const colorScheme = useComputedColorScheme();

    return (
        <AppShell.Main mt="md">
            <Container>
                <Card withBorder p={0} bg={colorScheme == 'dark' ? 'dark.9' : 'gray.1'}>
                    <Title ta="center" order={1} size="h2"><Text inherit variant="gradient" my="xs">Kink Inventory Master List</Text></Title>
                </Card>   
            </Container>
        </AppShell.Main>
    )
}