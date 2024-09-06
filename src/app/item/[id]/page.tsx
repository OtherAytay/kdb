'use client'
import { ConfirmDeleteModal } from "@/app/components/ConfirmDeleteModal"
import { deleteItems, duplicateItem, fetchAll } from "@/app/kdb"
import { Brand, Field, Item } from "@/app/kdb-types"
import { categoryDisplayName, deserializeItems, displayDate } from "@/app/utilities"
import { Container, Card, AppShell, Group, Button, Image, Title, Text, Anchor, SimpleGrid, Stack, Rating, Center, useComputedColorScheme, Table } from "@mantine/core"
import { useDisclosure, useSessionStorage } from "@mantine/hooks"
import { IconCopy, IconPencil, IconTrash } from "@tabler/icons-react"
import { count } from "console"
import { useRouter } from "next/navigation"
import { useEffect, useMemo } from "react"

const fieldColorOptions = {
    "general": "blue",
    "property": "green",
    "feature": "violet",
    "dimension": "orange"
}

export default function Home({ params }: { params: { id: string } }) {
    const { push } = useRouter();

    const [items, setItems] = useSessionStorage<Item[]>({ key: 'items', getInitialValueInEffect: true, deserialize: deserializeItems })
    const [brands, setBrands] = useSessionStorage<Brand[]>({ key: "brands", getInitialValueInEffect: true })

    useEffect(() => {
        fetchAll().then(() => setItems(deserializeItems(sessionStorage["items"])))
    }, [])

    const item = useMemo(() => items?.filter((i) => i._id == params.id)[0], [items, params])
    const brand = useMemo(() => brands?.filter((b) => b._id == item.brand_id)[0], [item])

    const [confirmDelete, confirmDeleteHandlers] = useDisclosure(false)
    const [deleteLoading, deleteLoadingHandlers] = useDisclosure(false)
    
    function deleteHandler() {
        deleteLoadingHandlers.open()
        deleteItems([item]).then(() => {
            confirmDeleteHandlers.close()
            deleteLoadingHandlers.close()
            push('/')
        })
    }
    
    const [duplicateLoading, duplicateLoadingHandlers] = useDisclosure(false)

    function duplicateHandler() {
        duplicateLoadingHandlers.open()
        duplicateItem(item).then((inserted: Realm.Services.MongoDB.InsertOneResult<any>) => {
            duplicateLoadingHandlers.close()
            push(`/item/${inserted.insertedId}`)
        })
    }

    if (!item) { return }
    return (
        <AppShell.Main mt="md">
            <Container>
                <Card withBorder p="xs" mb="md">
                    <Group justify="end">
                        <Button color="blue" leftSection={<IconPencil />} component="a" href={`/item/edit/${params.id}`}>Edit</Button>
                        <Button color="blue" leftSection={<IconCopy />} onClick={duplicateHandler}>Duplicate</Button>
                        <Button variant="outline" color="red" leftSection={<IconTrash />} loading={deleteLoading} onClick={confirmDeleteHandlers.open}>Delete</Button>
                    </Group>
                </Card>
                <Group grow preventGrowOverflow={false} align="center" justify="center" mb="md">
                    <Image w="auto" maw={333} mah={333} radius="md" src={item.image} />
                    <GeneralInfoCard item={item} brand={brand} />
                </Group>
                <SimpleGrid cols={{ base: 1, sm: 3 }} mb="md">
                    <PropertyCard item={item} />
                    <FeatureCard item={item} />
                    <DimensionCard item={item} />
                </SimpleGrid>
            </Container>
            <ConfirmDeleteModal type={"items"} count={1} deleteHandler={deleteHandler} opened={confirmDelete} onClose={confirmDeleteHandlers.close} />
        </AppShell.Main>

    )
}

function GeneralInfoCard({ item, brand }: { item: Item, brand: Brand }) {
    const colorScheme = useComputedColorScheme()

    let itemName = <Title ta="center" order={1}><Text fz="h2" fw="bold" c={fieldColorOptions["general"]}>{item.name}</Text></Title>
    if (item.url) {
        itemName = <Anchor href={item.url} target="_blank" rel="noopener noreferrer"><Title ta="center" order={1}><Text fz="h2" fw="bold" c={fieldColorOptions["general"]}>{item.name}</Text></Title></Anchor>
    }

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
                <Text ta="center">{item.wishlist ? <Text span c="yellow">Wishlisted</Text> : "Purchased"} {purchaseDate} {price}</Text>
            </Card.Section>
        )
    }

    let description = null
    if (item.description) {
        description = (
            <Card.Section display={item.description != "" ? "block" : "none"} withBorder inheritPadding p="xs">
                <Text ta="center">{item.description}</Text>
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
            <Card.Section withBorder inheritPadding p="xs" >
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
        <Card withBorder bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
            <Card.Section withBorder inheritPadding p="xs">
                {itemName}
                {brandDisplay}
            </Card.Section>
            {purchase}
            {description}
            {sizesColors}
            {rating}
        </Card>
    )
}

function PropertyCard({ item }: { item: Item }) {
    const colorScheme = useComputedColorScheme()
    const propertyColor = fieldColorOptions["property"]

    type Property = [string, any]
    const properties: Property[] = Object.entries(item).filter(([key, value]) => key.startsWith("property_") && value)

    return (
        <Card withBorder bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
            <Card.Section withBorder p="sm">
                <Title ta="center" order={2}><Text fz="h3" fw="bold" c={propertyColor}>Properties</Text></Title>
            </Card.Section>
            <Card.Section>
                <Table withColumnBorders withTableBorder>
                    <Table.Tbody>
                        {properties.map((p: Property) => (
                            <Table.Tr key={p[0]}>
                                <Table.Td tt="capitalize" ta="end" c={propertyColor}>{p[0].replace("property", "").replaceAll("_", " ")}</Table.Td>
                                <Table.Td>{p[1]}</Table.Td>
                            </Table.Tr>
                        ))}
                    </Table.Tbody>
                </Table>
            </Card.Section>

        </Card>
    )
}

function FeatureCard({ item }: { item: Item }) {
    const colorScheme = useComputedColorScheme()
    const featureColor = fieldColorOptions["feature"]

    type Feature = [string, any]
    const features: Feature[] = Object.entries(item).filter(([key, value]) => key.startsWith("feature_") && value)
    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields", getInitialValueInEffect: true })

    return (
        <Card withBorder bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
            <Card.Section withBorder p="sm">
                <Title ta="center" order={2}><Text fz="h3" fw="bold" c={featureColor}>Features</Text></Title>
            </Card.Section>
            <Card.Section>
                <Table withColumnBorders withTableBorder>
                    <Table.Tbody>
                        {features.map((f: Feature) => (
                            <Table.Tr key={f[0]}>
                                <Table.Td tt="capitalize" ta="end" c={featureColor}>{f[0].replace("feature_", "").replaceAll("_", " ")}</Table.Td>
                                <Table.Td>{fields?.filter((fd: Field) => fd.name == f[0].replace("feature_", ""))[0].description}</Table.Td>
                            </Table.Tr>
                        ))}
                    </Table.Tbody>
                </Table>
            </Card.Section>

        </Card>
    )
}

function DimensionCard({ item }: { item: Item }) {
    const colorScheme = useComputedColorScheme()
    const dimensionColor = fieldColorOptions["dimension"]

    type Dimension = [string, any]
    const properties: Dimension[] = Object.entries(item).filter(([key, value]) => key.startsWith("dimension_") && value)

    return (
        <Card withBorder bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
            <Card.Section withBorder p="sm">
                <Title ta="center" order={2}><Text fz="h3" fw="bold" c={dimensionColor}>Dimensions</Text></Title>
            </Card.Section>
            <Card.Section>
                <Table withColumnBorders withTableBorder>
                    <Table.Tbody>
                        {properties.map((d: Dimension) => (
                            <Table.Tr key={d[0]}>
                                <Table.Td tt="capitalize" ta="end" c={dimensionColor}>{d[0].replace("dimension_", "").replaceAll("_", " ")}</Table.Td>
                                <Table.Td>{d[1] ? `${d[1].toFixed(2)} in` : ""}</Table.Td>
                            </Table.Tr>
                        ))}
                    </Table.Tbody>
                </Table>
            </Card.Section>

        </Card>
    )
}