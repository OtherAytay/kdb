'use client'
import { ActionIcon, AppShell, Button, Card, Center, Checkbox, Container, Fieldset, Group, NumberInput, Radio, Rating, SegmentedControl, Select, SimpleGrid, Slider, Stack, Text, TextInput, Textarea, Title, Tooltip } from "@mantine/core";
import { DateInput, DatePickerInput } from "@mantine/dates";
import { useSessionStorage } from "@mantine/hooks";
import { IconCurrencyDollar, IconPlus } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createItem, fetchAll } from "../kdb";
import { Brand, Category, Field } from "../kdb-types";
import { UseFormReturnType, useForm } from "@mantine/form";
import { app } from "../mongo";

interface ItemFormType {
    name: string,
    brand_id: string,
    url: string,
    image: string,
    price: number,
    purchase_date: Date,
    description: string,
    rating: number,
    rating_note: string,
    manufacturer_size: string,
    manufacturer_color: string,
    user_size: string,
    user_color: string,
    [property: `property_${string}`]: string;
    [feature: `feature_${string}`]: boolean;
    [dimension: `dimension_${string}`]: number;
}

export default function Home() {
    const { push } = useRouter()

    useEffect(() => {
        if (!app.currentUser) {
            push('/login')
        }
    })

    const [showBrandModal, setShowBrandModal] = useState(false);
    const [showPropertyModal, setShowPropertyModal] = useState(false)
    const [showFeatureModal, setShowFeatureModal] = useState(false)
    const [showDimensionModal, setShowDimensionModal] = useState(false)
    const [category, setCategory] = useState<Category>("dildo")

    useEffect(() => {
        fetchAll()
    }, [])

    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields", defaultValue: undefined })
    const properties = fields?.filter((f: Field) => f.type == "property" && f.category == category)
    const features = fields?.filter((f: Field) => f.type == "feature" && f.category == category)
    const dimensions = fields?.filter((f: Field) => f.type == "dimension" && f.category == category)

    const itemForm = useForm<ItemFormType>({})

    useEffect(() => {
        if (properties && features && dimensions) {
            itemForm.setInitialValues({
                name: "",
                brand_id: "",
                url: "",
                image: "",
                price: 0,
                purchase_date: new Date(),
                description: "",
                rating: 0,
                rating_note: "",
                manufacturer_size: "",
                manufacturer_color: "",
                user_size: "",
                user_color: "",
                ...properties?.reduce((acc: any, p: Field) => { return { ...acc, ["property_" + p.name]: "" } }, {}),
                ...features?.reduce((acc: any, p: Field) => { return { ...acc, ["feature_" + p.name]: false } }, {}),
                ...dimensions?.reduce((acc: any, p: Field) => { return { ...acc, ["dimension_" + p.name]: null } }, {})
            })
            itemForm.reset()
        }
    }, [fields, category])

    function handleSubmit(values: ItemFormType) {
        if (app.currentUser) {
            const item = { ...values, category: category, owner_id: app.currentUser.id }
            createItem(item).then(() => {
                push("/")
            })
        }
    }

    if (!fields) { return }
    console.log(fields)

    return (
        <AppShell.Main my="md">
            <Container>
                <form onSubmit={itemForm.onSubmit(handleSubmit)}>
                    <GeneralInfoCard itemForm={itemForm} category={category} setCategory={setCategory} />
                    <SimpleGrid cols={{ base: 1, sm: 3 }} mt="md">
                        <PropertiesCard itemForm={itemForm} selectedCategory={category} />
                        <FeaturesCard itemForm={itemForm} selectedCategory={category} />
                        <DimensionsCard itemForm={itemForm} selectedCategory={category} />
                    </SimpleGrid>
                    <Button mt="md" fullWidth type="submit">Create Item</Button>
                </form>
            </Container>
        </AppShell.Main>
    )
}

function GeneralInfoCard({ itemForm, category, setCategory }: { itemForm: UseFormReturnType<ItemFormType>, category: Category, setCategory: any }) {
    const [brands, setBrands] = useSessionStorage<Brand[]>({ key: "brands" })
    const generalInfoColor = "blue"

    return (
        <Card p="lg" withBorder>
            <Card.Section withBorder py="sm">
                <Title size="h2">
                    <Text inherit c={generalInfoColor} ta="center">General Information</Text>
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
                        value={category}
                        onChange={setCategory}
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
                        {...itemForm.getInputProps('name')}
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
                        {...itemForm.getInputProps('brand_id')}
                    />
                    {/* Product URL */}
                    <TextInput
                        label="Product URL"
                        placeholder="https://www.dildostore.com/products/123"
                        size="md"
                        type="url"
                        {...itemForm.getInputProps('url')}
                    />
                    {/* Item Image */}
                    <TextInput
                        label="Image"
                        placeholder="https://www.dildostore.com/products/123/image.jpg"
                        size="md"
                        type="url"
                        {...itemForm.getInputProps('image')}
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
                        {...itemForm.getInputProps('price')}
                    />
                    {/* Purchase Date */}
                    <DateInput
                        label="Purchase Date"
                        firstDayOfWeek={0}
                        {...itemForm.getInputProps('purchase_date')}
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
                            {...itemForm.getInputProps('description')}
                        />
                    </Stack>

                    <Stack gap={0} h="100%">
                        <Text ta="center">Rating</Text>
                        <Stack gap={0} h="100%" justify="end">
                            <Center>
                                <Rating
                                    pb="xs"
                                    size="lg"
                                    {...itemForm.getInputProps('rating')}
                                />
                            </Center>
                            <Textarea
                                placeholder="Explain your rating"
                                autosize
                                minRows={3}
                                {...itemForm.getInputProps('rating_note')}
                            />
                        </Stack>
                    </Stack>
                </SimpleGrid>
            </Card.Section>
            <Card.Section withBorder inheritPadding p="sm">
                <SimpleGrid cols={{ base: 1, sm: 2 }}>
                    {/* Manufacturer Size */}
                    <TextInput
                        label="Manufacturer Size"
                        description="Official size label from manufacturer"
                        placeholder="Medium"
                        {...itemForm.getInputProps('manufacturer_size')}
                    />
                    {/* User Size */}
                    <TextInput
                        label="User Size"
                        description="Size as specified by user"
                        placeholder="Small"
                        {...itemForm.getInputProps('user_size')}
                    />
                    {/* Manufacturer Color */}
                    <TextInput
                        label="Manufacturer Color"
                        description="Official color label from manufacturer"
                        placeholder="Graphite"
                        {...itemForm.getInputProps('manufacturer_color')}
                    />
                    {/* User Color */}
                    <TextInput
                        label="Manufacturer Size"
                        description="Color as specificed by user"
                        placeholder="Silver"
                        {...itemForm.getInputProps('user_color')}
                    />
                </SimpleGrid>
            </Card.Section>
        </Card>
    )
}

function PropertiesCard({ itemForm, selectedCategory }: { itemForm: UseFormReturnType<ItemFormType>, selectedCategory: Category }) {
    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields" })
    const properties = fields?.filter((f: Field) => f.type == "property" && f.category == selectedCategory)
    const propertyColor = "green"

    return (
        <Card p="lg" withBorder>
            <Card.Section withBorder inheritPadding p="sm">
                <Title size="h2">
                    <Text inherit c={propertyColor} ta="center">Properties</Text>
                </Title>
            </Card.Section>
            <Card.Section withBorder inheritPadding p="sm">
                {properties?.map((property: Field, idx: number) =>
                    <TextInput
                        key={idx}
                        label={property.name.replaceAll("_", " ")}
                        description={property.description}
                        placeholder={property.placeholder}
                        tt="capitalize"
                        {...itemForm.getInputProps('property_' + property.name)}
                    />
                )}
            </Card.Section>
        </Card>
    )
}

function FeaturesCard({ itemForm, selectedCategory }: { itemForm: UseFormReturnType<ItemFormType>, selectedCategory: Category }) {
    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields" })
    const features = fields?.filter((f: Field) => f.type == "feature" && f.category == selectedCategory)
    const featureColor = "violet"

    return (
        <Card p="lg" withBorder>
            <Card.Section withBorder inheritPadding p="sm">
                <Title size="h2">
                    <Text inherit c={featureColor} ta="center">Features</Text>
                </Title>
            </Card.Section>
            <Card.Section withBorder inheritPadding p="sm">
                <Stack gap="xs">
                    {features?.map((feature: Field, idx: number) =>
                        <Tooltip label={feature.description} refProp="rootRef" key={idx}>
                            <Checkbox
                                size="lg"
                                label={feature.name.replaceAll("_", " ")}
                                tt="capitalize"
                                {...itemForm.getInputProps('feature_' + feature.name)}
                            />
                        </Tooltip>

                        // --- Figure this out later ---
                        // <Checkbox.Card p="xs" {...itemForm.getInputProps('feature_' + feature.name)}>
                        //     <Group wrap="nowrap">
                        //         <Checkbox.Indicator />
                        //         <Stack gap={0}>
                        //             <Text tt="capitalize">{feature.name.replaceAll("_", " ")}</Text>
                        //             <Text c="dimmed">{feature.description}</Text>
                        //         </Stack>
                        //     </Group>
                        // </Checkbox.Card>
                    )}
                </Stack>
            </Card.Section>
        </Card>
    )
}

function DimensionsCard({ itemForm, selectedCategory }: { itemForm: UseFormReturnType<ItemFormType>, selectedCategory: Category }) {
    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields" })
    const dimensions = fields?.filter((f: Field) => f.type == "dimension" && f.category == selectedCategory)
    const dimensionColor = "orange"

    return (
        <Card p="lg" withBorder>
            <Card.Section withBorder inheritPadding p="sm">
                <Title size="h2">
                    <Text inherit c={dimensionColor} ta="center">Dimensions</Text>
                </Title>
            </Card.Section>
            <Card.Section withBorder inheritPadding p="sm">
                {dimensions?.map((dimension: Field, idx: number) =>
                    <NumberInput
                        key={idx}
                        label={dimension.name.replaceAll("_", " ")}
                        description={dimension.description}
                        placeholder={"6.9 in"}
                        suffix=" in"
                        thousandSeparator
                        step={0.1}
                        allowNegative={false}
                        tt="capitalize"
                        {...itemForm.getInputProps('dimension_' + dimension.name)}
                    />
                )}
            </Card.Section>
        </Card>
    )

}