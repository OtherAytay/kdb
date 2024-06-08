'use client'
import { fetchAll } from "@/app/kdb"
import { Brand, Item } from "@/app/kdb-types"
import { categoryDisplayName, displayDate } from "@/app/utilities"
import { Container, Card, AppShell, Group, Button, Image, Title, Text, Anchor, SimpleGrid, Stack, Rating, Center } from "@mantine/core"
import { useSessionStorage } from "@mantine/hooks"
import { IconPencil, IconTrash } from "@tabler/icons-react"
import { count } from "console"
import { useEffect, useMemo } from "react"

const fieldColorOptions = {
    "general": "blue",
    "property": "green",
    "feature": "violet",
    "dimension": "orange"
}

export default function Home({ params }: { params: { id: string } }) {
    const [items, setItems] = useSessionStorage<Item[]>({ key: 'items', defaultValue: [], getInitialValueInEffect: true })
    const [brands, setBrands] = useSessionStorage<Brand[]>({ key: "brands", defaultValue: [], getInitialValueInEffect: true })

    useEffect(() => {
        fetchAll().then(() => setItems(JSON.parse(sessionStorage["items"])))
    }, [])

    const item = useMemo(() => items.filter((i) => i._id == params.id)[0], [items, params])
    const brand = useMemo(() => brands.filter((b) => b._id == item.brand_id)[0], [item])
    console.log(item)

    if (!item) { return }
    return (
        <AppShell.Main mt="md">
            <Container>
                <Card withBorder p="xs" mb="md">
                    <Group justify="end">
                        <Button color="blue" leftSection={<IconPencil />}>Edit</Button>
                        <Button variant="outline" color="red" leftSection={<IconTrash />}>Delete</Button>
                    </Group>
                </Card>
                <Group grow align="start" justify="center">
                    <Image w="auto" maw={333} radius="md" src={item.image} />
                    <GeneralInfoCard item={item} brand={brand} />
                </Group>
                <Group grow align="start" justify="center">

                </Group>
            </Container>
        </AppShell.Main>

    )
}

function GeneralInfoCard({ item, brand }: { item: Item, brand: Brand }) {

    let brandDisplay = (<Title ta="center" order={2}><Text fz="h4">{categoryDisplayName[item.category]}</Text></Title>)
    if (brand) {
        brandDisplay = (<Title ta="center" order={2}><Text fz="h4">{categoryDisplayName[item.category]} by <Anchor href={brand.url} inherit>{brand.name}</Anchor></Text></Title>)
    }

    let purchase = null
    if (item.purchase_date || item.price) {
        let purchaseDate = item.purchase_date ? <Text span>on <Text span c={fieldColorOptions["general"]}>{displayDate(item.purchase_date)}</Text></Text> : null
        let price = item.price ? <Text span>for <Text c="green" span>{item.currency || "$"}{item.price}</Text></Text> : null

        purchase = (
            <Card.Section withBorder inheritPadding p="xs">
                <Text ta="center">Purchased {purchaseDate} {price}</Text>
            </Card.Section>
        )
    }

    let description = null
    if (item.description) {
        description = (
            <Card.Section display={item.description != "" ? "block" : "none"} withBorder inheritPadding p="xs">
                <Text>{item.description} yeet</Text>
            </Card.Section>
        )
    }

    let sizesColors = null
    if (item.manufacturer_size || item.manufacturer_color || item.user_size || item.user_color) {
        let manufacturer = null
        if (item.manufacturer_size || item.manufacturer_color) {
            let size = item.manufacturer_size ? <Text>Size: {item.manufacturer_size}</Text> : null
            let color = item.manufacturer_color ? <Text>Color: {item.manufacturer_color}</Text> : null

            manufacturer = (
                <Stack gap={0} align="center">
                    <Text >Manufacturer Specified</Text>
                    {size}
                    {color}
                </Stack>
            )
        }

        let user = null
        if (item.user_size || item.user_color) {
            let size = item.user_size ? <Text>Size: {item.user_size}</Text> : null
            let color = item.user_color ? <Text>Color: {item.user_color}</Text> : null

            user = (
                <Stack gap={0} align="center">
                    <Text fw="bold">User Specified</Text>
                    {size}
                    {color}
                </Stack>
            )
        }

        sizesColors = (
            <Card.Section withBorder inheritPadding p="xs">
                <SimpleGrid cols={{ base: 1, sm: [manufacturer, user].reduce((acc, curr) => curr ? ++acc : acc, 0) }}>
                    {manufacturer}
                    {user}
                </SimpleGrid>
            </Card.Section>
        )
    }

    let rating = null
    if (item.rating) {
        let rating_note = item.rating_note ? <Text ta="center">{item.rating_note}</Text> : null

        rating = (
            <Card.Section withBorder inheritPadding p="xs">
                <Center>
                    <Rating size="xl" readOnly value={item.rating} />
                </Center>
                {rating_note}
            </Card.Section>
        )
    }

    return (
        <Card withBorder>
            <Card.Section withBorder inheritPadding p="xs">
                <Title ta="center" order={1}><Text fz="h2" c={fieldColorOptions["general"]}>{item.name}</Text></Title>
                {brandDisplay}
            </Card.Section>
            {purchase}
            {description}
            {sizesColors}
            {rating}
        </Card>
    )
}