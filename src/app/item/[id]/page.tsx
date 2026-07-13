'use client'
import { ConfirmDeleteModal } from "@/app/components/ConfirmDeleteModal"
import { GeneralInfoCard } from "@/app/components/item/GeneralInfoCard"
import { deleteItems, duplicateItem, fetchAll } from "@/app/kdb"
import { Brand, Field, Item } from "@/app/kdb-types"
import { categoryDisplayName, deserializeItems, displayDate } from "@/app/utilities"
import { Container, Card, AppShell, Group, Button, Image, Title, Text, Anchor, SimpleGrid, Stack, Rating, Center, useComputedColorScheme, Table } from "@mantine/core"
import { useDisclosure, useSessionStorage } from "@mantine/hooks"
import { IconCopy, IconPencil, IconTrash } from "@tabler/icons-react"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, use } from "react"

const fieldColorOptions = {
    "general": "blue",
    "property": "green",
    "feature": "violet",
    "dimension": "orange"
}

export default function Home({ params }: { params: Promise<{ id: string }> }) {
    const { push } = useRouter();
    const { id } = use(params);

    const [items, setItems] = useSessionStorage<Item[]>({ key: 'items', getInitialValueInEffect: true, deserialize: deserializeItems })
    const [brands, setBrands] = useSessionStorage<Brand[]>({ key: "brands", getInitialValueInEffect: true })

    useEffect(() => {
        fetchAll().then((results) => {
            const didFetchNewData = results.some((r: any) => r.status === 'fulfilled')
            if (didFetchNewData && sessionStorage["items"]) {
                setItems(deserializeItems(sessionStorage["items"]))
            }
        })
    }, [])

    const item = useMemo(() => items?.filter((i) => i._id == id)[0], [items, id])
    const brand = useMemo(() => brands?.filter((b) => b._id == item?.brand_id)[0], [item, brands])

    const [confirmDelete, confirmDeleteHandlers] = useDisclosure(false)
    const [deleteLoading, deleteLoadingHandlers] = useDisclosure(false)
    
    function deleteHandler() {
        if (!item) return;
        deleteLoadingHandlers.open()
        deleteItems([item]).then(() => {
            confirmDeleteHandlers.close()
            deleteLoadingHandlers.close()
            push('/')
        })
    }
    
    const [duplicateLoading, duplicateLoadingHandlers] = useDisclosure(false)

    function duplicateHandler() {
        if (!item) return;
        duplicateLoadingHandlers.open()
        duplicateItem(item).then((inserted: any) => {
            duplicateLoadingHandlers.close()
            push(`/item/${inserted.id}`)
        })
    }

    if (!item || (item.brand_id && !brand)) { return }
    return (
        <AppShell.Main mt="md">
            <Container>
                <Card withBorder p="xs" mb="md">
                    <Group justify="end">
                        <Button color="blue" leftSection={<IconPencil />} component="a" href={`/item/edit/${id}`}>Edit</Button>
                        <Button color="blue" leftSection={<IconCopy />} onClick={duplicateHandler}>Duplicate</Button>
                        <Button variant="outline" color="red" leftSection={<IconTrash />} loading={deleteLoading} onClick={confirmDeleteHandlers.open}>Delete</Button>
                    </Group>
                </Card>
                <Group grow preventGrowOverflow={false} align="center" justify="center" mb="md">
                    {item.image ? <Image w="auto" maw={333} mah={333} radius="md" src={item.image} /> : null}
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