import * as api from "@/app/api";
import { ActionIcon, Autocomplete, Button, Card, Center, Checkbox, Fieldset, Group, Modal, NumberInput, Rating, ScrollArea, SegmentedControl, Select, SimpleGrid, Stack, Switch, TagsInput, Text, TextInput, Textarea, Title, Tooltip, useComputedColorScheme } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { UseFormReturnType, useForm } from "@mantine/form";
import { useDisclosure, useSessionStorage } from "@mantine/hooks";
import { IconBrowser, IconCalendarPin, IconCurrencyDollar, IconPhoto, IconPlus, IconShoppingCartOff, IconShoppingCartStar } from "@tabler/icons-react";
import { uniq } from "lodash";
import { useEffect, useMemo, useState } from "react";
import { createBrand, createField } from "../kdb";
import { Brand, Category, Field, FieldType, Item, categoryList, fieldColorOptions } from "../kdb-types";
import { ClearableRating } from "./ClearableRating";
import { deserializeItems } from "../utilities";

export interface ItemFormType {
    name: string,
    brand_id: string,
    url: string,
    image: string,
    price: number | undefined,
    purchase_date: Date,
    wishlist: number,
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

export type SelectOrCategory = "select" | Category

export function GeneralInfoCard({ itemForm, category, setCategory, wishlisted, wishlistHandlers, openBrandModal }: { itemForm: UseFormReturnType<ItemFormType>, category: SelectOrCategory, setCategory: any, wishlisted: boolean, wishlistHandlers: any, openBrandModal: any }) {
    const colorScheme = useComputedColorScheme()

    const [brands, setBrands] = useSessionStorage<Brand[]>({ key: "brands" })
    const generalInfoColor = fieldColorOptions["general"]

    const [items, setItems] = useSessionStorage<Item[]>({ key: "items", deserialize: deserializeItems })
    const manufacturerColors: string[] = useMemo(() => uniq(items?.map((i: Item) => i.manufacturer_color).filter((i) => i)) as string[], [items])
    const userColors: string[] = useMemo(() => uniq(items?.map((i: Item) => i.user_color).filter((i) => i)) as string[], [items])
    const manufacturerSizes: string[] = useMemo(() => uniq(items?.map((i: Item) => i.manufacturer_size).filter((i) => i)) as string[], [items])
    const userSizes: string[] = useMemo(() => uniq(items?.map((i: Item) => i.user_size).filter((i) => i)) as string[], [items])

    function selectToday() {
        itemForm.setValues({'purchase_date': new Date()})
    }

    let dateOrWish = null
    if (wishlisted) {
        dateOrWish = (
            <NumberInput
                label="Wishlist Priority"
                placeholder="5"
                allowDecimal={false}
                allowNegative={false}
                min={1}
                {...itemForm.getInputProps('wishlist')}
            />
        )
    } else {
        dateOrWish = (
            <DateInput
                label="Purchase Date"
                disabled={wishlisted}
                highlightToday
                firstDayOfWeek={0}
                {...itemForm.getInputProps('purchase_date')}
                rightSection={
                    <Tooltip label="Today">
                        <ActionIcon variant="subtle" onClick={selectToday}><IconCalendarPin /></ActionIcon>
                    </Tooltip>
                }
            />
        )
    }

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
                        data={[{ label: <Text fw="bold">Select Category</Text>, value: "select" }, ...categoryList]}
                        bg={colorScheme == "dark" ? "dark.6" : "white"}
                        size="md"
                        tt="capitalize"
                        value={category}
                        onChange={setCategory}
                    />
                </Center>
                <Text ta="center" c="dimmed">Changing item category will reset all fields. Please select the correct category first.</Text>
            </Card.Section>
            <Fieldset variant="unstyled" disabled={category == "select"}>
                <Card.Section withBorder inheritPadding p="sm" pt="lg">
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
                            searchable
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
                            rightSection={
                                <Tooltip label="Preview URL in new tab">
                                    <ActionIcon
                                        variant="subtle"
                                        h="100%"
                                        color={generalInfoColor}
                                        size="md" flex="1"
                                        disabled={(itemForm.values.url && itemForm.values.url.length == 0) as boolean}
                                        component="a"
                                        href={itemForm.values.url}
                                        target="blank"
                                        rel="noreferrer noopener">
                                        <IconBrowser />
                                    </ActionIcon>
                                </Tooltip>
                            }
                            {...itemForm.getInputProps('url')}
                        />
                        {/* Item Image */}
                        <TextInput
                            label="Image"
                            placeholder="https://www.dildostore.com/products/123/image.jpg"
                            size="md"
                            type="url"
                            rightSection={
                                <Tooltip label="Preview image in new tab">
                                    <ActionIcon
                                        variant="subtle"
                                        h="100%"
                                        color={generalInfoColor}
                                        size="md" flex="1"
                                        disabled={(itemForm.values.image && itemForm.values.image.length == 0) as boolean}
                                        component="a"
                                        href={itemForm.values.image}
                                        target="blank"
                                        rel="noreferrer noopener">
                                        <IconPhoto />
                                    </ActionIcon>
                                </Tooltip>
                            }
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
                        {/* Purchase Date / Wishlist */}
                        <Group grow preventGrowOverflow={false} align="end">
                            {dateOrWish}
                            <Tooltip label="Wishlist" refProp="rootRef">
                                <Switch
                                    flex="0"
                                    size="xl"
                                    radius="md"
                                    color={generalInfoColor}
                                    onLabel={<IconShoppingCartStar />}
                                    offLabel={<IconShoppingCartOff />}
                                    checked={wishlisted}
                                    onChange={wishlistHandlers.toggle}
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
                                minRows={6}
                                {...itemForm.getInputProps('description')}
                            />
                        </Stack>
                        {/* Rating + Rating Note */}
                        <Stack gap={0} h="100%">
                            <Text ta="center">Rating</Text>
                            <Stack gap={0} h="100%" justify="end">
                                <Center>
                                    <ClearableRating
                                        my="xs"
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
                            label="User Color"
                            description="Color as specificed by user"
                            placeholder="Silver"
                            data={userColors}
                            {...itemForm.getInputProps('user_color')}
                        />
                    </SimpleGrid>
                </Card.Section>
            </Fieldset>
        </Card>
    )
}

export function PropertiesCard({ itemForm, selectedCategory, openFieldModal }: { itemForm: UseFormReturnType<ItemFormType>, selectedCategory: SelectOrCategory, openFieldModal: any }) {
    const colorScheme = useComputedColorScheme()

    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields" })
    const properties = fields?.filter((f: Field) => f.type == "property" && f.category == selectedCategory)
    const propertyColor = fieldColorOptions["property"]

    return (
        <Fieldset variant="unstyled" disabled={selectedCategory == "select"}>
            <Card p="lg" withBorder mah="85vh" bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
                <Card.Section withBorder inheritPadding p="sm">
                    <Title size="h2">
                        <Text inherit c={propertyColor} ta="center">Properties</Text>
                    </Title>
                </Card.Section>
                <Card.Section withBorder inheritPadding p="sm">
                    <ScrollArea.Autosize mah="60vh" offsetScrollbars scrollbars="y">
                        {properties?.map((property: Field, idx: number) => {
                            const props = itemForm.getInputProps('property_' + property.name);
                            return (
                                <TextInput
                                    key={idx}
                                    label={property.name.replaceAll("_", " ")}
                                    description={property.description}
                                    placeholder={property.placeholder}
                                    tt="capitalize"
                                    {...props}
                                    value={props.value !== undefined ? props.value : ""}
                                />
                            )
                        })}
                    </ScrollArea.Autosize>
                </Card.Section>
                <Card.Section h="100%" withBorder p="sm">
                    <Stack h="100%" justify="end">
                        <Button fullWidth color={propertyColor} onClick={() => openFieldModal("property")}>Create Property</Button>
                    </Stack>
                </Card.Section>
            </Card>
        </Fieldset>
    )
}

export function FeaturesCard({ itemForm, selectedCategory, openFieldModal }: { itemForm: UseFormReturnType<ItemFormType>, selectedCategory: SelectOrCategory, openFieldModal: any }) {
    const colorScheme = useComputedColorScheme()

    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields" })
    const features = fields?.filter((f: Field) => f.type == "feature" && f.category == selectedCategory)
    const featureColor = fieldColorOptions["feature"]
    const featureColorHex = "#6741d9" // violet

    return (
        <Fieldset variant="unstyled" disabled={selectedCategory == "select"}>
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
                                    <Checkbox.Card p="xs" value={feature.name} key={idx} bg={colorScheme == "dark" ? "dark.6" : "white"} style={{ borderColor: itemForm.values.features.includes(feature.name) ? featureColorHex : "" }}>
                                        <Group wrap="nowrap">
                                            <Checkbox.Indicator size="md" />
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
        </Fieldset>
    )
}

export function DimensionsCard({ itemForm, selectedCategory, openFieldModal }: { itemForm: UseFormReturnType<ItemFormType>, selectedCategory: SelectOrCategory, openFieldModal: any }) {
    const colorScheme = useComputedColorScheme()

    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields" })
    const dimensions = fields?.filter((f: Field) => f.type == "dimension" && f.category == selectedCategory)
    const dimensionColor = fieldColorOptions["dimension"]

    return (
        <Fieldset variant="unstyled" disabled={selectedCategory == "select"}>
            <Card p="lg" withBorder mah="85vh" bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
                <Card.Section withBorder inheritPadding p="sm">
                    <Title size="h2">
                        <Text inherit c={dimensionColor} ta="center">Dimensions</Text>
                    </Title>
                </Card.Section>
                <Card.Section withBorder inheritPadding p="sm">
                    <ScrollArea.Autosize mah="60vh" offsetScrollbars scrollbars="y">
                        {dimensions?.map((dimension: Field, idx: number) => {
                            const props = itemForm.getInputProps('dimension_' + dimension.name);
                            return (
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
                                    {...props}
                                    value={props.value !== undefined ? props.value : ""}
                                />
                            )
                        })}
                    </ScrollArea.Autosize>
                </Card.Section>
                <Card.Section h="100%" withBorder p="sm">
                    <Stack h="100%" justify="end">
                        <Button fullWidth color={dimensionColor} onClick={() => openFieldModal("dimension")}>Create Dimension</Button>
                    </Stack>
                </Card.Section>
            </Card>
        </Fieldset>
    )

}

export function CreateBrandModal({ opened, onClose }: { opened: boolean, onClose: any }) {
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
                    ? brandNames?.includes(value)
                        ? "Brand already exists"
                        : null
                    : "Brand must have a name"
        },
    })

    function submit(values: BrandFormType) {
        if (api.getAuthToken()) {
            const brand: Brand = { ...values, owner_id: "" }
            createBrand(brand).then(() => {
                setBrands(JSON.parse(sessionStorage["brands"]));
                onClose()
            }).catch(e => {
                brandForm.setFieldError('name', e.message);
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
                        label="Rating Note"
                        placeholder="Details about this brand..."
                        {...brandForm.getInputProps('rating_note')}
                    />
                    <Button type="submit">Create Brand</Button>
                </Stack>
            </form>
        </Modal>
    )
}

export function CreateFieldModal({ fieldType, setFields, selectedCategory, opened, onClose }: { fieldType: FieldType, setFields: any, selectedCategory: Category, opened: boolean, onClose: any }) {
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
        if (api.getAuthToken()) {
            values.name = values.name.toLowerCase().replaceAll(" ", "_")
            const field: Field = { ...values, type: fieldType, owner_id: "" }
            createField(field).then(() => {
                setFields(JSON.parse(sessionStorage["fields"]));
                fieldForm.reset()
                onClose()
            }).catch(e => {
                fieldForm.setFieldError('name', e.message);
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
                            data={categoryList}
                            size="xs"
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
                        display={fieldType != "property" ? "none" : "block"}
                        {...fieldForm.getInputProps('placeholder')}
                    />
                    <Button color={fieldColor} tt="capitalize" type="submit">Create {fieldType}</Button>
                </Stack>
            </form>
        </Modal>
    )
}