'use client'
import { AppShell, Card, Center, Container, SegmentedControl, Select, Text, TextInput, Title } from "@mantine/core";
import { useSessionStorage } from "@mantine/hooks";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Brand, CategoryList } from "../kdb-types";
import { fetchAll } from "../kdb";

export default function Home() {
    const [showBrandModal, setShowBrandModal] = useState(false);
    const [showPropertyModal, setShowPropertyModal] = useState(false)
    const [showFeatureModal, setShowFeatureModal] = useState(false)
    const [showDimensionModal, setShowDimensionModal] = useState(false)
    const [category, setCategory] = useState("dildo")
    const router = useRouter()

    const [brands, setBrands] = useSessionStorage({ key: "brands" })

    useEffect(() => {
        fetchAll()
    })

    return (
        <AppShell.Main mt="md">
            <Container size="xl">
                <GeneralInfoCard />
            </Container>
        </AppShell.Main>
    )
}

function GeneralInfoCard() {
    const [brands, setBrands] = useSessionStorage<Brand[]>({ key: "brands" })
    const generalInfoColor = "blue"

    return (
        <Card p="lg">
            <Card.Section withBorder py="sm">
                <Title size="h2">
                    <Text inherit c={generalInfoColor} ta="center">General Properties</Text>
                </Title>
            </Card.Section>
            <Card.Section withBorder p="sm">
                <Center>
                    {/* Type */}
                    <SegmentedControl
                        color={generalInfoColor}
                        data={[
                            { label: "Dildo", value: "dildo" },
                            { label: "Anal Toy", value: "anal" },
                            { label: "BDSM Gear", value: "bdsm" },
                            { label: "Clothing", value: "clothing" },
                            { label: "Cosmetic", value: "cosmetic" },
                        ]}
                        size="md"
                        tt="capitalize"
                    />
                </Center>
            </Card.Section>
            <Card.Section withBorder inheritPadding p="sm">
                <TextInput
                    label="Item Name"
                    placeholder="Dildinator 3000"
                    size="md"
                    withAsterisk
                />
                <Select
                    label="Brand"
                    data={brands?.map((b: Brand) => { return { label: b.name, value: b._id as string } })}
                    size="md"
                    mt="md"
                />
                <TextInput
                    label="Product URL"
                    placeholder="https://www.dildostore.com/products/123"
                    size="md"
                    withAsterisk
                    mt="sm"
                />
            </Card.Section>
        </Card>
    )

}