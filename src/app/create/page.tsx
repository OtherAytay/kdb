'use client'
import { ActionIcon, AppShell, Autocomplete, Button, Card, Center, Checkbox, Container, Fieldset, Group, Modal, NumberInput, Radio, Rating, ScrollArea, SegmentedControl, Select, SimpleGrid, Slider, Stack, Switch, Text, TextInput, Textarea, Title, Tooltip, useComputedColorScheme } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useDisclosure, useSessionStorage } from "@mantine/hooks";
import { IconCurrencyDollar, IconPlus, IconShoppingCartOff, IconShoppingCartStar } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createBrand, createField, createItem, fetchAll } from "../kdb";
import { Brand, Category, Field, FieldType, Item } from "../kdb-types";
import { UseFormReturnType, useForm } from "@mantine/form";
import { app } from "../mongo";

interface ItemFormType {
    name: string,
    brand_id: string,
    url: string,
    image: string,
    price: number,
    purchase_date: Date,
    wishlist: boolean,
    description: string,
    rating: number,
    rating_note: string,
    manufacturer_size: string,
    manufacturer_color: string,
    user_size: string,
    user_color: string,
    features: string[]; // transform to individual keys on submit
    [property: `property_${string}`]: string;
    [dimension: `dimension_${string}`]: number;
}

const categoryOptions = [
    { label: "Dildo", value: "dildo" },
    { label: "Anal Toy", value: "anal" },
    { label: "BDSM Gear", value: "bdsm" },
    { label: "Clothing", value: "clothing" },
    { label: "Cosmetic", value: "cosmetic" },
]

const fieldColorOptions = {
    "general": "blue",
    "property": "green",
    "feature": "violet",
    "dimension": "orange"
}

export default function Home() {
    const { push } = useRouter()

    useEffect(() => {
        if (!app.currentUser) {
            push('/login')
        }
    })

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
                wishlist: false,
                description: "",
                rating: 0,
                rating_note: "",
                manufacturer_size: "",
                manufacturer_color: "",
                user_size: "",
                user_color: "",
                features: [],
                ...properties?.reduce((acc: any, p: Field) => { return { ...acc, ["property_" + p.name]: "" } }, {}),
                //...features?.reduce((acc: any, p: Field) => { return { ...acc, ["feature_" + p.name]: false } }, {}),
                ...dimensions?.reduce((acc: any, p: Field) => { return { ...acc, ["dimension_" + p.name]: null } }, {})
            })
            itemForm.reset()
        }
    }, [fields, category])

    function submit(values: ItemFormType) {
        if (app.currentUser) {
            const {features, ...rest} = values
            const item: Item = {...rest, category: category, owner_id: app.currentUser.id }
            features.forEach((feature: string) => item[`feature_${feature}`] = true)
             
            createItem(item).then(() => {
                push("/")
            })
        }
    }

    // Modal Management
    const [brandModalOpened, brandModalHandlers] = useDisclosure(false)

    const [fieldType, setFieldType] = useState<FieldType>("property")
    const [fieldModalOpened, fieldModalHandlers] = useDisclosure(false)

    function openFieldModal(fieldType: FieldType) {
        setFieldType(fieldType)
        fieldModalHandlers.open()
    }

    if (!fields) { return }
    return (
        <AppShell.Main my="md">
            <Container>
                <form onSubmit={itemForm.onSubmit(submit)}>
                    <GeneralInfoCard itemForm={itemForm} category={category} setCategory={setCategory} openBrandModal={brandModalHandlers.open} />
                    <SimpleGrid cols={{ base: 1, sm: 3 }} mt="md">
                        <PropertiesCard itemForm={itemForm} selectedCategory={category} openFieldModal={openFieldModal} />
                        <FeaturesCard itemForm={itemForm} selectedCategory={category} openFieldModal={openFieldModal} />
                        <DimensionsCard itemForm={itemForm} selectedCategory={category} openFieldModal={openFieldModal} />
                    </SimpleGrid>
                    <Button mt="md" fullWidth type="submit">Create Item</Button>
                </form>
            </Container>
            <CreateBrandModal opened={brandModalOpened} onClose={brandModalHandlers.close} />
            <CreateFieldModal fieldType={fieldType} setFields={setFields} selectedCategory={category} opened={fieldModalOpened} onClose={fieldModalHandlers.close} />
        </AppShell.Main>
    )
}

function GeneralInfoCard({ itemForm, category, setCategory, openBrandModal }: { itemForm: UseFormReturnType<ItemFormType>, category: Category, setCategory: any, openBrandModal: any }) {
    const colorScheme = useComputedColorScheme()

    const [brands, setBrands] = useSessionStorage<Brand[]>({ key: "brands" })
    const generalInfoColor = fieldColorOptions["general"]

    const [items, setItems] = useSessionStorage<Item[]>({key: "items", defaultValue: []})
    const manufacturerColors: string[] = useMemo(() => items.map((i: Item) => i.manufacturer_color).filter((i) => i) as string[], [items])
    const userColors: string[] = useMemo(() => items.map((i: Item) => i.user_color).filter((i) => i) as string[], [items])
    const manufacturerSizes: string[] = useMemo(() => items.map((i: Item) => i.manufacturer_size).filter((i) => i) as string[], [items])
    const userSizes: string[] = useMemo(() => items.map((i: Item) => i.user_size).filter((i) => i) as string[], [items])

    return (
        <Card p="lg" withBorder bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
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
                        data={categoryOptions}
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
                        rightSection={<ActionIcon variant="subtle" h="100%" color={generalInfoColor} size="md" flex="1" onClick={openBrandModal}><IconPlus /></ActionIcon>}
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
                    <Group grow preventGrowOverflow={false} align="end">
                        <DateInput
                            label="Purchase Date"
                            disabled={itemForm.values.wishlist}
                            firstDayOfWeek={0}
                            {...itemForm.getInputProps('purchase_date')}
                        />
                        <Tooltip label="Wishlist" refProp="rootRef">
                            <Switch
                                flex="0"
                                size="xl"
                                radius="md"
                                color={generalInfoColor}
                                onLabel={<IconShoppingCartStar />}
                                offLabel={<IconShoppingCartOff />}
                                {...itemForm.getInputProps('wishlist')}
                            />
                        </Tooltip>
                    </Group>
                </SimpleGrid>
            </Card.Section>
            <Card.Section withBorder inheritPadding p="sm">
                <SimpleGrid cols={{ base: 1, sm: 2 }}>
                    {/* Description */}
                    <Stack gap={0} h="100%">
                        <Text ta="center">Description</Text>
                        <Textarea
                            placeholder="Describe the item"
                            autosize
                            minRows={5}
                            {...itemForm.getInputProps('description')}
                        />
                    </Stack>
                    {/* Rating + Rating Note */}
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
                    <Autocomplete
                        label="Manufacturer Size"
                        description="Official size label from manufacturer"
                        placeholder="Medium"
                        data={manufacturerSizes}
                        {...itemForm.getInputProps('manufacturer_size')}
                    />
                    {/* User Size */}
                    <Autocomplete
                        label="User Size"
                        description="Size as specified by user"
                        placeholder="Small"
                        data={userSizes}
                        {...itemForm.getInputProps('user_size')}
                    />
                    {/* Manufacturer Color */}
                    <Autocomplete
                        label="Manufacturer Color"
                        description="Official color label from manufacturer"
                        placeholder="Graphite"
                        data={manufacturerColors}
                        {...itemForm.getInputProps('manufacturer_color')}
                    />
                    {/* User Color */}
                    <Autocomplete
                        label="User Size"
                        description="Color as specificed by user"
                        placeholder="Silver"
                        data={userColors}
                        {...itemForm.getInputProps('user_color')}
                    />
                </SimpleGrid>
            </Card.Section>
        </Card>
    )
}

function PropertiesCard({ itemForm, selectedCategory, openFieldModal }: { itemForm: UseFormReturnType<ItemFormType>, selectedCategory: Category, openFieldModal: any }) {
    const colorScheme = useComputedColorScheme()

    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields" })
    const properties = fields?.filter((f: Field) => f.type == "property" && f.category == selectedCategory)
    const propertyColor = fieldColorOptions["property"]

    return (
        <Card p="lg" withBorder mah="85vh" bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
            <Card.Section withBorder inheritPadding p="sm">
                <Title size="h2">
                    <Text inherit c={propertyColor} ta="center">Properties</Text>
                </Title>
            </Card.Section>
            <Card.Section withBorder inheritPadding p="sm">
                <ScrollArea.Autosize mah="60vh" offsetScrollbars scrollbars="y">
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
                </ScrollArea.Autosize>
            </Card.Section>
            <Card.Section h="100%" withBorder p="sm">
                <Stack h="100%" justify="end">
                    <Button fullWidth color={propertyColor} onClick={() => openFieldModal("property")}>Create Property</Button>
                </Stack>
            </Card.Section>
        </Card>
    )
}

function FeaturesCard({ itemForm, selectedCategory, openFieldModal }: { itemForm: UseFormReturnType<ItemFormType>, selectedCategory: Category, openFieldModal: any }) {
    const colorScheme = useComputedColorScheme()

    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields" })
    const features = fields?.filter((f: Field) => f.type == "feature" && f.category == selectedCategory)
    const featureColor = fieldColorOptions["feature"]
    const featureColorHex = "#6741d9" // violet

    return (
        <Card p="lg" withBorder mah="85vh" bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
            <Card.Section withBorder inheritPadding p="sm">
                <Title size="h2">
                    <Text inherit c={featureColor} ta="center">Features</Text>
                </Title>
            </Card.Section>
            <Card.Section withBorder inheritPadding p="sm">
                <ScrollArea.Autosize mah="60vh" offsetScrollbars scrollbars="y">
                    <Checkbox.Group {...itemForm.getInputProps(`features`)}>
                        <Stack gap="xs">
                            {features?.map((feature: Field, idx: number) =>
                                <Checkbox.Card p="xs" value={feature.name} key={idx} bg={colorScheme == "dark" ? "dark.6" : "white"} style={{borderColor: itemForm.values.features.includes(feature.name) ? featureColorHex : ""}}>
                                    <Group wrap="nowrap">
                                        <Checkbox.Indicator size="md"/>
                                        <Stack gap={0}>
                                            <Text tt="capitalize">{feature.name.replaceAll("_", " ")}</Text>
                                            <Text c="dimmed">{feature.description}</Text>
                                        </Stack>
                                    </Group>
                                </Checkbox.Card>

                                // <Tooltip label={feature.description} position="right" offset={-60} refProp="rootRef" key={idx}>
                                //     <Checkbox
                                //         size="lg"
                                //         label={feature.name.replaceAll("_", " ")}
                                //         tt="capitalize"
                                //         {...itemForm.getInputProps(`feature_${feature.name}`)}
                                //     />
                                // </Tooltip>
                            )}
                        </Stack>
                    </Checkbox.Group>
                </ScrollArea.Autosize>

            </Card.Section>
            <Card.Section h="100%" withBorder p="sm">
                <Stack h="100%" justify="end">
                    <Button fullWidth color={featureColor} onClick={() => openFieldModal("feature")}>Create Feature</Button>
                </Stack>
            </Card.Section>
        </Card>
    )
}

function DimensionsCard({ itemForm, selectedCategory, openFieldModal }: { itemForm: UseFormReturnType<ItemFormType>, selectedCategory: Category, openFieldModal: any }) {
    const colorScheme = useComputedColorScheme()

    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields" })
    const dimensions = fields?.filter((f: Field) => f.type == "dimension" && f.category == selectedCategory)
    const dimensionColor = fieldColorOptions["dimension"]

    return (
        <Card p="lg" withBorder mah="85vh" bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
            <Card.Section withBorder inheritPadding p="sm">
                <Title size="h2">
                    <Text inherit c={dimensionColor} ta="center">Dimensions</Text>
                </Title>
            </Card.Section>
            <Card.Section withBorder inheritPadding p="sm">
                <ScrollArea.Autosize mah="60vh" offsetScrollbars scrollbars="y">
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
                </ScrollArea.Autosize>
            </Card.Section>
            <Card.Section h="100%" withBorder p="sm">
                <Stack h="100%" justify="end">
                    <Button fullWidth color={dimensionColor} onClick={() => openFieldModal("dimension")}>Create Dimension</Button>
                </Stack>
            </Card.Section>
        </Card>
    )

}

function CreateBrandModal({ opened, onClose }: { opened: boolean, onClose: any }) {
    const [brands, setBrands] = useSessionStorage<Brand[]>({ key: "brands" })
    const brandNames = useMemo(() => brands?.map((b) => b.name), [brands])

    type BrandFormType = {
        name: string,
        url: string,
        note: string,
        rating: number,
        rating_note: string,
    }

    const brandForm = useForm<BrandFormType>({
        validateInputOnBlur: true,
        initialValues: {
            name: '',
            url: '',
            note: '',
            rating: 0,
            rating_note: '',
        },
        validate: {
            name: (value) =>
                value
                    ? brandNames.includes(value)
                        ? "Brand already exists"
                        : null
                    : "Brand must have a name"
        },
    })

    function submit(values: BrandFormType) {
        if (app.currentUser) {
            const brand: Brand = { ...values, owner_id: app.currentUser.id }
            createBrand(brand).then(() => {
                setBrands(JSON.parse(sessionStorage["brands"]));
                onClose()
            })
        }
    }

    return (
        <Modal opened={opened} onClose={onClose} title="Create Brand">
            <form onSubmit={brandForm.onSubmit(submit)}>
                <Stack gap="xs">
                    {/* Brand Name */}
                    <TextInput
                        label="Brand Name"
                        placeholder="Blush"
                        withAsterisk
                        {...brandForm.getInputProps('name')}
                    />
                    {/* Website URL */}
                    <TextInput
                        label="Website URL"
                        placeholder="https://blushvibe.com/"
                        type="url"
                        {...brandForm.getInputProps('url')}
                    />
                    {/* Note */}
                    <Textarea
                        label="Note"
                        placeholder="Details about this brand..."
                        {...brandForm.getInputProps('note')}
                    />
                    {/* Rating */}
                    <Text size="sm" fw={500}>Rating</Text>
                    <Center>
                        <Rating
                            size="lg"
                            {...brandForm.getInputProps('rating')}
                        />
                    </Center>
                    {/* Rating Note */}
                    <Textarea
                        label="Note"
                        placeholder="Details about this brand..."
                        {...brandForm.getInputProps('note')}
                    />
                    <Button type="submit">Create Brand</Button>
                </Stack>
            </form>
        </Modal>
    )
}

function CreateFieldModal({ fieldType, setFields, selectedCategory, opened, onClose }: { fieldType: FieldType, setFields: any, selectedCategory: Category, opened: boolean, onClose: any }) {
    const fieldColor = fieldColorOptions[fieldType]

    type FieldFormType = {
        name: string,
        category: Category,
        description: string,
        placeholder: string,
    }

    const fieldForm = useForm<FieldFormType>({
        validateInputOnBlur: true,
        initialValues: {
            name: '',
            category: selectedCategory,
            description: '',
            placeholder: '',
        },
        validate: {
            name: (value) =>
                value ? null : "Field must have a name"
        },
    })

    useEffect(() => {
        fieldForm.setFieldValue('category', selectedCategory)
    }, [selectedCategory])

    function submit(values: FieldFormType) {
        if (app.currentUser) {
            values.name = values.name.toLowerCase().replaceAll(" ", "_")
            const field: Field = { ...values, type: fieldType, owner_id: app.currentUser.id }
            createField(field).then(() => {
                setFields(JSON.parse(sessionStorage["fields"]));
                onClose()
            })
        }
    }

    return (
        <Modal opened={opened} onClose={onClose} tt="capitalize" title={`Create ${fieldType}`}>
            <form onSubmit={fieldForm.onSubmit(submit)}>
                <Stack gap="xs">
                    {/* Field Name */}
                    <TextInput
                        label={`${fieldType} Name`}
                        placeholder="Appearance"
                        withAsterisk
                        tt="capitalize"
                        {...fieldForm.getInputProps('name')}
                    />
                    {/* Category */}
                    <Text size="sm" fw={500}>Category</Text>
                    <Center>
                        <SegmentedControl
                            color={fieldColor}
                            data={categoryOptions}
                            size="sm"
                            tt="capitalize"
                            {...fieldForm.getInputProps('category')}
                        />
                    </Center>
                    {/* Description */}
                    <TextInput
                        label="Description"
                        placeholder="e.g. explanation, examples"
                        description="Explanatory text that will show here"
                        {...fieldForm.getInputProps('description')}
                    />
                    {/* Placeholder */}
                    <TextInput
                        label="Placeholder"
                        placeholder="This is a placeholder"
                        description="Explanatory text that will show inside the textbox"
                        {...fieldForm.getInputProps('placeholder')}
                    />
                    <Button color={fieldColor} tt="capitalize" type="submit">Create {fieldType}</Button>
                </Stack>
            </form>
        </Modal>
    )
}