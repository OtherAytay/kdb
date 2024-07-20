'use client'
import { Anchor, AppShell, Card, Container, Image, SimpleGrid, Text, Title } from "@mantine/core";
import { Roulette } from "../roulette-types";
import { getImage } from "../utilities";
import { SissyProstitution } from "./sissy-prostitution/page";

export default function Home() {
    return (
        <AppShell.Main mt="md">
            <Container>
                <SimpleGrid cols={3}>
                    {Roulettes.map((roulette, idx) => <RouletteCard roulette={roulette} />)}
                </SimpleGrid>
            </Container>
        </AppShell.Main>
    )
}

function RouletteCard({ roulette }: { roulette: Roulette }) {
    return (
        <Anchor td="none" href={`/roulette/${roulette.slug}`}>
            <Card>
                <Card.Section>
                    <Image src={getImage(roulette)} h={200} fit="cover" radius="md" />
                </Card.Section>
                <Card.Section>
                    <Title order={3} ta="center">{roulette.name}</Title>
                </Card.Section>
                <Card.Section inheritPadding>
                    <Text>{roulette.description}</Text>
                </Card.Section>
            </Card>
        </Anchor>
    )
}

const Roulettes: Roulette[] = [
    SissyProstitution
]
