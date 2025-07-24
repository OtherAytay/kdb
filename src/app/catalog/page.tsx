'use client'
import { ActionIcon, Anchor, AppShell, Avatar, Button, Card, Container, Divider, Flex, Grid, Group, HoverCard, Popover, Select, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { CatalogGroup, CatalogItem, CatalogItemDetail, CatalogGroups, CatalogItems, CatalogItemFlat, CatalogAssignment } from "./catalog-items";
import { IconArrowRight, IconArrowUp, IconHanger, IconStarFilled } from "@tabler/icons-react";
import { useSessionStorage } from "@mantine/hooks";
import { useEffect, useState } from "react";
import { assignCatalogItem } from "./catalog";
import { categoryDisplayName, deserializeItems } from "../utilities";
import { Brand, Item } from "../kdb-types";
import { GeneralInfoCard } from "../components/item/GeneralInfoCard";
import { fetchAll } from "../kdb";

const CatalogItemsFlat: CatalogItemFlat[] = Object.entries(CatalogItems).map(([name, details]) => { return { name: name as CatalogItem, ...details } })

export default function Home({ params }: { params: { id: string } }) {
  const [catalog, setCatalog] = useSessionStorage<CatalogAssignment>({ key: 'catalog', getInitialValueInEffect: true })
  const [items, setItems] = useSessionStorage<Item[]>({ key: 'items', getInitialValueInEffect: true, deserialize: deserializeItems })
  const [brands, setBrands] = useSessionStorage<Brand[]>({ key: "brands", getInitialValueInEffect: true })

  useEffect(() => {
    fetchAll()
  }, [])

  return (
    <AppShell.Main mt='md'>
      <Container size='xl'>
        <Grid>
          {Object.keys(CatalogGroups).map((group, idx) => (
            <Grid.Col key={idx} span={4}>
              <CatalogGroupDisplay group={group as CatalogGroup} catalog={catalog} setCatalog={setCatalog} items={items} brands={brands} catalogItems={CatalogItemsFlat.filter((item) => item.groups.includes(group))} />
            </Grid.Col>
          ))}
        </Grid>
      </Container>
    </AppShell.Main>
  )
}

function CatalogGroupDisplay({ group, catalog, setCatalog, catalogItems, items, brands }: { group: CatalogGroup, catalog: CatalogAssignment, setCatalog: any, catalogItems: CatalogItemFlat[], items: Item[], brands: Brand[] }) {
  const groupDetails = CatalogGroups[group]

  const catalogItemsSorted = catalogItems.sort((a, b) => b.priority - a.priority)

  return (
    <Card withBorder p='md' pb='xl'>
      <Card.Section><Title fz='h3' ta='center' my='sm' c='pink'>{group}</Title></Card.Section>
      <Card.Section inheritPadding>
        <Stack>
          {catalogItemsSorted.map((item, idx) => <CatalogItemDisplay key={idx} catalogItem={item} items={items} catalog={catalog} setCatalog={setCatalog} brands={brands} />)}
        </Stack>
      </Card.Section>
    </Card>
  )
}

function CatalogItemDisplay({ catalogItem, items, brands, catalog, setCatalog }: { catalogItem: CatalogItemFlat, items: Item[], brands: Brand[], catalog: CatalogAssignment, setCatalog: any }) {
  let item: Item | null = null
  let brand: Brand | null = null
  if (catalog && catalog[catalogItem.name]) {
    item = items?.filter((i) => i._id == catalog[catalogItem.name])[0]
    brand = brands?.filter((b) => b._id == item?.brand_id)[0]
  }

  let itemRenderOption: any = {}
  if (items) {
    for (const item of items) {
      let { _id, ...rest } = item
      itemRenderOption[_id as string] = rest
    }
  }

  const [itemSelection, setItemSelection] = useState<string | null>('')

  function assignItem() {
    const selectedItem = items.filter((i) => i._id == itemSelection)[0]
    assignCatalogItem(catalog._id as string, catalogItem.name, selectedItem).then(() => {
      let newCatalog = structuredClone(catalog)
      newCatalog[catalogItem.name] = itemSelection as string
      setCatalog(newCatalog)
    })
  }

  let itemPriority = <ThemeIcon size='lg' variant='light' color='violet'><IconArrowUp size={14} /><Text ms={2}>{catalogItem.priority}</Text></ThemeIcon>
  let itemBudget = <ThemeIcon size='lg' variant='light' color='orange'><Text>${catalogItem.budget}</Text></ThemeIcon>
  let itemButton = (
    <Popover>
      <Popover.Target>
        <Button variant='subtle' size='sm' fullWidth>Assign item</Button>
      </Popover.Target>
      <Popover.Dropdown>
        <Group gap='xs'>
          <Select
            variant="filled"
            searchable
            value={itemSelection} onChange={setItemSelection}
            data={items?.filter((i) => i.category == catalogItem.category).map((i) => { return { value: i._id as string, label: i.name } })}
            comboboxProps={{ width: 400, transitionProps: { transition: 'pop', duration: 200 }, withinPortal: false }}
            renderOption={({ option, checked }) => (
              <Group wrap='nowrap'>
                <Avatar src={itemRenderOption[option.value].image} />
                <Text truncate='end'>{itemRenderOption[option.value].name}</Text>
              </Group>
            )}
          />
          <ActionIcon size='lg' onClick={assignItem}><IconArrowRight /></ActionIcon>
          </Group>
      </Popover.Dropdown>
    </Popover>
  )

  if (item && brand) {
    itemPriority = <ThemeIcon size='lg' variant='light' color='yellow'><IconStarFilled size={14} /><Text ms={2}>{item.rating}</Text></ThemeIcon>
    itemBudget = <ThemeIcon size='lg' variant='light' color='green'><Text fz='xs'>${item.price}</Text></ThemeIcon>
    itemButton = (
      <HoverCard>
        <HoverCard.Target>
          <Anchor href={`/item/${item._id}`} ta='center'><Button variant='subtle'>{item.name}</Button></Anchor>
        </HoverCard.Target>
        <HoverCard.Dropdown p={0}>
          <GeneralInfoCard item={item} brand={brand} />
        </HoverCard.Dropdown>
      </HoverCard>
    )
  }

  return (
    <Card withBorder p='xs'>
      <Group gap='sm' grow preventGrowOverflow={false}>
        <Avatar size='lg' radius='md' flex="1" src={item?.image} color='pink'><IconHanger /></Avatar>
        <Divider orientation="vertical" flex="0" />
        <Group flex='5' grow preventGrowOverflow={false} gap='xs' wrap='wrap'>
          <Stack flex="1" gap='xs'>
            {itemPriority}
            {itemBudget}
          </Stack>
          <Stack flex="5" gap={0}>
            <Text fw='bold' ta='center'>{catalogItem.name}</Text>
            {catalogItem.description ? <Text ta='center'>{catalogItem.description}</Text> : null}
            {itemButton}
          </Stack>
        </Group>
      </Group>
    </Card>
  )
}