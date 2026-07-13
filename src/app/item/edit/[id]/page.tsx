'use client'
import { ItemFormType, GeneralInfoCard, PropertiesCard, FeaturesCard, DimensionsCard, CreateBrandModal, CreateFieldModal } from "@/app/components/Create"
import { createItem, editItem, fetchAll } from "@/app/kdb"
import { Item, Brand, Category, Field, FieldType } from "@/app/kdb-types"
import { AppShell, Container, SimpleGrid, Button } from "@mantine/core"
import { useForm } from "@mantine/form"
import { useDisclosure, useSessionStorage } from "@mantine/hooks"
import * as api from '@/app/api'
import { useEffect, useMemo, useState, use } from "react"
import { useRouter } from "next/navigation"
import { deserializeItems } from "@/app/utilities"

export default function Home({ params }: { params: Promise<{ id: string }> }) {
    const { push } = useRouter()
    const { id } = use(params)

    useEffect(() => {
        fetchAll().then((results) => {
            const didFetchNewData = results.some((r: any) => r.status === 'fulfilled')
            if (didFetchNewData) {
                if (sessionStorage["items"]) setItems(deserializeItems(sessionStorage["items"]))
                if (sessionStorage["brands"]) setBrands(JSON.parse(sessionStorage["brands"]))
                if (sessionStorage["fields"]) setFields(JSON.parse(sessionStorage["fields"]))
            }
        })
    }, [])

    const [items, setItems] = useSessionStorage<Item[]>({ key: 'items', getInitialValueInEffect: true, deserialize: deserializeItems  })
    const [brands, setBrands] = useSessionStorage<Brand[]>({ key: "brands", getInitialValueInEffect: true })
    const [fields, setFields] = useSessionStorage<Field[]>({ key: "fields" })

    const item = useMemo(() => items?.filter((i) => i._id == id)[0], [items, id])
    const brand = useMemo(() => brands?.filter((b) => b._id == item?.brand_id)[0], [item, brands])
    const [category, setCategory] = useState<Category>(item?.category || "dildo")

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

    const [wishlisted, wishlistHandlers] = useDisclosure(false)

    useEffect(() => {
        if (item) {
            setCategory(item.category)
            if (item.wishlist) { wishlistHandlers.open()}
        }
    }, [item])


    useEffect(() => {
        if (item && properties && features && dimensions) {

            const itemFeatures = Object.entries(item).filter(([key, value]) => key.startsWith("feature_") && value).map(([key, value]) => key.replace("feature_", ""))

            itemForm.setInitialValues({
                name: item.name,
                brand_id: item.brand_id,
                url: item.url,
                image: item.image,
                price: item.price,
                purchase_date: item.purchase_date ? new Date(item.purchase_date as Date) : new Date(),
                wishlist: item.wishlist || 1,
                description: item.description,
                rating: item.rating,
                rating_note: item.rating_note,
                manufacturer_size: item.manufacturer_size,
                manufacturer_color: item.manufacturer_color,
                user_size: item.user_size,
                user_color: item.user_color,
                features: itemFeatures,
                ...properties?.reduce((acc: any, p: Field) => { return { ...acc, ["property_" + p.name]: item[`property_${p.name}`] } }, {}),
                //...features?.reduce((acc: any, p: Field) => { return { ...acc, ["feature_" + p.name]: false } }, {}),
                ...dimensions?.reduce((acc: any, p: Field) => { return { ...acc, ["dimension_" + p.name]: item[`dimension_${p.name}`] } }, {})
            })
            itemForm.reset()
        }
    }, [fields, category])

    function submit(values: ItemFormType) {
        if (!item) return;
        if (api.getAuthToken()) {
            const { features, wishlist, purchase_date, ...rest } = values
            // Preserve existing labels; only update fields explicitly edited in this form
            const updatedItem: Item = { ...rest, category: category, owner_id: "", labels: item.labels || [] }
            if (wishlisted) { 
                updatedItem.wishlist = wishlist
                updatedItem.purchase_date = undefined
            } else {
                updatedItem.purchase_date = purchase_date
                updatedItem.wishlist = undefined
            }

            features.forEach((feature: string) => updatedItem[`feature_${feature}`] = true)

            editItem(item._id as string, updatedItem).then(() => {
                push(`/item/${id}`)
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
                    <Button mt="md" fullWidth type="submit">Edit Item</Button>
                </form>
            </Container>
            <CreateBrandModal opened={brandModalOpened} onClose={brandModalHandlers.close} />
            <CreateFieldModal fieldType={fieldType} setFields={setFields} selectedCategory={category} opened={fieldModalOpened} onClose={fieldModalHandlers.close} />
        </AppShell.Main>
    )
}