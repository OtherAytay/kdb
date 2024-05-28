'use client'
import { ActionIcon, AppShell, Card, Center, Container, Group, NumberInput, Rating, SegmentedControl, Select, SimpleGrid, Slider, Stack, Text, TextInput, Textarea, Title } from "@mantine/core";
import { DateInput, DatePickerInput } from "@mantine/dates";
import { useSessionStorage } from "@mantine/hooks";
import { IconCurrencyDollar, IconPlus } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchAll } from "../kdb";
import { Brand } from "../kdb-types";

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
        <AppShell.Main my="md">
            <Container>
                <GeneralInfoCard />
            </Container>
        </AppShell.Main>
    )
}

function GeneralInfoCard() {
    const [brands, setBrands] = useSessionStorage<Brand[]>({ key: "brands" })
    const generalInfoColor = "blue"

    return (
        <Card p="lg" withBorder>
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
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xs">
                    {/* Item Name */}
                    <TextInput
                        label="Name"
                        placeholder="Dildinator 3000"
                        size="md"
                        withAsterisk
                    />
                    {/* Brand */}
                    <Select
                        flex="5"
                        label="Brand"
                        allowDeselect
                        placeholder="DildoStore"
                        data={brands?.map((b: Brand) => { return { label: b.name, value: b._id as string } })}
                        size="md"
                        rightSectionPointerEvents="all"
                        rightSection={<ActionIcon variant="subtle" h="100%" color={generalInfoColor} size="md" flex="1"><IconPlus /></ActionIcon>}
                    />
                    {/* Product URL */}
                    <TextInput
                        label="Product URL"
                        placeholder="https://www.dildostore.com/products/123"
                        size="md"
                        type="url"
                    />
                    {/* Item Image */}
                    <TextInput
                        label="Image"
                        placeholder="https://www.dildostore.com/products/123/image.jpg"
                        size="md"
                        type="url"
                    />
                    {/* Price */}
                    <NumberInput
                        label="Price"
                        leftSection={<IconCurrencyDollar />}
                        placeholder="69.69"
                        thousandSeparator
                        decimalScale={2}
                        fixedDecimalScale
                        allowNegative={false}
                        hideControls
                    />
                    {/* Purchase Date */}
                    <DateInput
                        label="Purchase Date"
                        defaultDate={new Date("05/06/2002")}
                        firstDayOfWeek={0}
                    />
                </SimpleGrid>
            </Card.Section>
            <Card.Section withBorder inheritPadding p="sm">
                <SimpleGrid cols={{ base: 1, sm: 2 }}>
                    <Stack gap={0} h="100%">
                        <Text ta="center">Description</Text>
                        <Textarea
                            placeholder="Describe the item"
                            autosize
                            minRows={5}
                        />
                    </Stack>

                    <Stack gap={0} h="100%">
                        <Text ta="center">Rating</Text>
                        <Stack gap={0} h="100%" justify="end">
                            <Center>
                                <Rating
                                    pb="xs"
                                    size="lg"
                                />
                            </Center>
                            <Textarea
                                placeholder="Explain your rating"
                                autosize
                                minRows={3}
                            />
                        </Stack>
                    </Stack>
                </SimpleGrid>
            </Card.Section>
            <Card.Section withBorder inheritPadding p="sm">
                <SimpleGrid cols={{base: 1, sm: 2}}>
                    {/* Manufacturer Size */}
                    <TextInput
                        label="Manufacturer Size"
                        description="Official size label from manufacturer"
                        placeholder="Medium"
                    />
                    {/* User Size */}
                    <TextInput
                        label="User Size"
                        description="Size as specified by user"
                        placeholder="Small"
                    />
                    {/* Manufacturer Color */}
                    <TextInput
                        label="Manufacturer Color"
                        description="Official color label from manufacturer"
                        placeholder="Graphite"
                    />
                    {/* User Color */}
                    <TextInput
                        label="Manufacturer Size"
                        description="Color as specificed by user"
                        placeholder="Silver"
                    />
                </SimpleGrid>
            </Card.Section>
        </Card>
    )
}

function PropertiesCard({}) {

}

function FeaturesCard({}) {

}

function DimensionsCard({}) {

}