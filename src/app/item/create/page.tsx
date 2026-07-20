'use client'
import { ActionIcon, AppShell, Autocomplete, Button, Card, Center, Checkbox, Container, Fieldset, Group, Modal, NumberInput, Radio, Rating, ScrollArea, SegmentedControl, Select, SimpleGrid, Slider, Stack, Switch, Text, TextInput, Textarea, Title, Tooltip, useComputedColorScheme } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useDisclosure, useSessionStorage } from "@mantine/hooks";
import { IconCurrencyDollar, IconPlus, IconShoppingCartOff, IconShoppingCartStar } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createBrand, createField, createItem, fetchAll } from "@/app/kdb";
import { Brand, Category, Field, FieldType, Item } from "@/app/kdb-types";
import { UseFormReturnType, useForm } from "@mantine/form";
import * as api from "@/app/api";
import { GeneralInfoCard, PropertiesCard, FeaturesCard, DimensionsCard, CreateBrandModal, CreateFieldModal, ItemFormType, SelectOrCategory } from "@/app/components/Create";

export default function Home() {
    const { push } = useRouter()

    useEffect(() => {
        if (!api.getAuthToken()) {
            push('/login')
        }
    }, [push])

    const [category, setCategory] = useState<SelectOrCategory>("select")
    const [wishlisted, wishlistHandlers] = useDisclosure(false)


    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields", getInitialValueInEffect: true })

    useEffect(() => {
        fetchAll().then((results) => {
            const didFetchNewData = results.some((r: any) => r.status === 'fulfilled')
            if (didFetchNewData) {
                if (sessionStorage["fields"]) setFields(JSON.parse(sessionStorage["fields"]))
            }
        })
    }, [])

    const properties = fields?.filter((f: Field) => f.type == "property" && f.category == category)
    const features = fields?.filter((f: Field) => f.type == "feature" && f.category == category)
    const dimensions = fields?.filter((f: Field) => f.type == "dimension" && f.category == category)

    const itemForm = useForm<ItemFormType>({
        validateInputOnBlur: true,
        initialValues: {
            name: "",
            brand_id: "",
            url: "",
            image: "",
            price: undefined,
            purchase_date: new Date(),
            wishlist: undefined,
            description: "",
            rating: 0,
            rating_note: "",
            manufacturer_size: "",
            manufacturer_color: "",
            user_size: "",
            user_color: "",
            features: [],
        } as any,
        validate: {
            name: (value) => value.length == 0 ? "Name must not be empty" : null
        }
    })

    useEffect(() => {
        if (properties && features && dimensions) {
            itemForm.setInitialValues({
                name: "",
                brand_id: "",
                url: "",
                image: "",
                price: undefined,
                purchase_date: new Date(),
                wishlist: undefined,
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
        if (api.getAuthToken()) {
            const {features, wishlist, purchase_date, ...rest} = values
            const item: Item = {...rest, category: category as Category, owner_id: "", labels: [] }
            if (wishlisted) { 
                item.wishlist = wishlist
                item.purchase_date = null
            } else {
                item.purchase_date = purchase_date
                item.wishlist = null
            }
            features.forEach((feature: string) => item[`feature_${feature}`] = true)
             
            createItem(item).then((inserted: any) => {
                push(`/item/${inserted._id}`)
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
                    <GeneralInfoCard itemForm={itemForm} category={category} setCategory={setCategory} wishlisted={wishlisted} wishlistHandlers={wishlistHandlers} openBrandModal={brandModalHandlers.open} />
                    <SimpleGrid cols={{ base: 1, sm: 3 }} mt="md">
                        <PropertiesCard itemForm={itemForm} selectedCategory={category} openFieldModal={openFieldModal} />
                        <FeaturesCard itemForm={itemForm} selectedCategory={category} openFieldModal={openFieldModal} />
                        <DimensionsCard itemForm={itemForm} selectedCategory={category} openFieldModal={openFieldModal} />
                    </SimpleGrid>
                    <Button mt="md" fullWidth type="submit" disabled={category == "select"}>Create Item</Button>
                </form>
            </Container>
            <CreateBrandModal opened={brandModalOpened} onClose={brandModalHandlers.close} />
            <CreateFieldModal fieldType={fieldType} setFields={setFields} selectedCategory={category as Category} opened={fieldModalOpened} onClose={fieldModalHandlers.close} />
        </AppShell.Main>
    )
}