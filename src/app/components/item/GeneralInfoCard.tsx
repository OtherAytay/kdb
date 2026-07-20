import { Item, Brand, fieldColorOptions } from "@/app/kdb-types"
import { categoryDisplayName, displayDate } from "@/app/utilities"
import { useComputedColorScheme, Title, Anchor, Card, Stack, SimpleGrid, Center, Rating, Text } from "@mantine/core"

export function GeneralInfoCard({ item, brand }: { item: Item, brand?: Brand }) {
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
    if (item.purchase_date || item.price || item.wishlist) {
        let purchaseDate = item.purchase_date && !item.wishlist ? <Text span>on <Text span c={fieldColorOptions["general"]}>{displayDate(item.purchase_date)}</Text></Text> : null
        let price = item.price ? <Text span>for <Text c="green" span>{item.currency || "$"}{item.price}</Text></Text> : null

        purchase = (
            <Card.Section withBorder inheritPadding p="xs">
                <Text ta="center">{item.wishlist ? <Text span c="yellow">Wishlisted (Priority {item.wishlist})</Text> : "Purchased"} {purchaseDate} {price}</Text>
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