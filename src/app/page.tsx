'use client'
import { Avatar, Text, Card, Center, Container, Group, SegmentedControl, Stack, Anchor, AppShell, Burger, HoverCard, Badge, ThemeIcon, Button, TextInput, Select } from "@mantine/core";
import { IconLayoutGrid, IconListDetails, IconTextCaption } from "@tabler/icons-react";
import { useLiveQuery } from "dexie-react-hooks";
import { DataTable, useDataTableColumns } from "mantine-datatable";
import { useContext, useEffect, useState } from "react";
import { db } from "./db";
import { Brand, Category, Item } from "./kdb-types";
import { categoryDisplayName, displayCurrency, displayDate } from "./utilities";
import { useAutoAnimate } from '@formkit/auto-animate/react'

import { PageContext, CollapseContext } from "./layout";
import { useDebouncedState, useDebouncedValue, useSessionStorage } from "@mantine/hooks";
import { fetchAll } from "./kdb";

export default function Home() {
  const [table, setTable] = useState<string | null>("items");
  const [view, setView] = useState("list");


  const [sort, setSort] = useState({
    columnAccessor: 'id',
    direction: 'asc',
  })
  const [filters, setFilters] = useState<FilterSet>({} as FilterSet)

  useEffect(() => {
    fetchAll()
  })

  const [items, setItems] = useSessionStorage<Item[]>({ key: 'items' })

  const [selected, setSelected] = useState([])
  console.log(items)

  const collapseContext: CollapseContext | null = useContext(PageContext)

  return (
    <>
      <AppShell.Navbar p="sm">
        <FilterPanel filters={filters} setFilters={setFilters} />
      </AppShell.Navbar>
      <AppShell.Main mt="md">
        <Container size="xl">
          <Stack>
            <Card p="sm" py="xs">
              <Group>
                <Burger opened={collapseContext?.opened} onClick={collapseContext?.toggle} />
                <SegmentedControl
                  display="none"
                  value={view}
                  onChange={setView}
                  color="violet"
                  data={[
                    { label: <Center><IconListDetails /></Center>, value: "list" },
                    { label: <Center><IconLayoutGrid /></Center>, value: "card" },
                  ]}
                />
                <Select 
                  value={table}
                  onChange={setTable}
                  allowDeselect={false}
                  variant="filled"
                  data={[
                    {label: "Items", value: "items" },
                    {label: "Brands", value: "brands", disabled: true},
                    {label: "Properties", value: "properties", disabled: true}
                  ]}
                />
              </Group>
            </Card>
            {view == "list" && items ? <ItemTable items={items} selected={selected} setSelected={setSelected} sort={sort} setSort={setSort} /> : null}
          </Stack>
        </Container>
      </AppShell.Main>
    </>

  );
}

function ItemTable({ items, selected, setSelected, sort, setSort }:
  { items: Item[], selected: Item[], setSelected: any, sort: any, setSort: any }) {
  
  const [brands, setBrands] = useSessionStorage<Brand[]>({key: 'brands'})

  const [bodyRef] = useAutoAnimate<HTMLTableSectionElement>();
  const { effectiveColumns } = useDataTableColumns<Item>({
    key: "items",
    columns: [
      {
        accessor: 'name', title: 'Name', sortable: true, width: "20rem", resizable: true, draggable: true, render: ({ _id, name, image }, idx) => (
          <Group key={idx}>
            <Avatar src={image} radius="sm" />
            <Anchor href={"/item/" + _id}>{name}</Anchor>
          </Group>
        )
      },
      { accessor: 'category', resizable: true, draggable: true, toggleable: true, render: ({ category }) => categoryDisplayName[category] },
      {
        accessor: 'brand_id', title: 'Brand', resizable: true, draggable: true, toggleable: true, render: ({ brand_id }) => {
          let brand = brands?.filter((brand: Brand) => brand._id == brand_id)[0]
          if (brand) {
            return (
              <Anchor href={brand.url} target="_blank" rel="noopener noreferrer">{brand.name}</Anchor>
            )
          }
        }
      },
      {
        accessor: 'description', resizable: true, draggable: true, toggleable: true, render: ({ description }) => {
          if (description) {
            return (
              <HoverCard width="15rem" >
                <HoverCard.Target>
                  <Center>
                    <ThemeIcon size="lg" color="green" radius="sm"><IconTextCaption /></ThemeIcon>
                  </Center>
                </HoverCard.Target>
                <HoverCard.Dropdown>
                  <Text>{description}</Text>
                </HoverCard.Dropdown>
              </HoverCard>
            )
          } else {
            return (
              <Center>
                <Badge radius="sm" color="red">None</Badge>
              </Center>
            )
          }
        }
      },
      {
        accessor: 'rating', resizable: true, draggable: true, toggleable: true, render: ({ rating, rating_note }) => {
          if (rating_note) {
            return (
              <HoverCard width="15rem" >
                <HoverCard.Target>
                  <Center>
                    <Badge size="lg" radius="sm" color="yellow.5">
                      <Text fw="bold">{rating}</Text>
                    </Badge>
                  </Center>
                </HoverCard.Target>
                <HoverCard.Dropdown>
                  <Text>{rating_note}</Text>
                </HoverCard.Dropdown>
              </HoverCard>
            )
          } else {
            return (
              <Center>
                <Badge size="lg" radius="sm" color="yellow.5">
                  <Text fw="bold">{rating}</Text>
                </Badge>
              </Center>
            )
          }
        }
      },
      { accessor: 'price', resizable: true, draggable: true, toggleable: true, sortable: true, render: ({ price }) => <Text>{displayCurrency(price)}</Text> },
      { accessor: 'purchase_date', resizable: true, draggable: true, toggleable: true, sortable: true, render: ({ purchase_date }) => <Text>{displayDate(purchase_date)}</Text> },
      { accessor: 'user_size', resizable: true, draggable: true, toggleable: true },
      { accessor: 'user_color', resizable: true, draggable: true, toggleable: true }
    ]
  });

  return (
    <DataTable
      // styling
      withTableBorder
      withColumnBorders
      striped
      highlightOnHover
      shadow="sm"
      borderRadius="sm"
      mih={150}
      fz={"md"}

      // selection
      selectedRecords={selected}
      onSelectedRecordsChange={setSelected}
      selectionCheckboxProps={{ radius: "sm" }}
      idAccessor="id"

      records={items}
      sortStatus={sort}
      onSortStatusChange={setSort}

      bodyRef={bodyRef}
      columns={effectiveColumns}
      storeColumnsKey="items"
    />
  )
}

function FilterPanel({ filters, setFilters }: { filters: FilterSet, setFilters: any }) {

  // Keyword filters
  const [nameFilter, setNameFilter] = useDebouncedState("", 200)
  const [sizeFilter, setSizeFilter] = useDebouncedState("", 200)
  const [colorFilter, setColorFilter] = useDebouncedState("", 200)

  // Range filters
  const [ratingFilter, setRatingFilter] = useState<[number, number]>([0, 5])
  const [priceFilter, setPriceFilter] = useState<[number, number] | null>()
  const [purchaseDateFilter, setPurchaseDateFilter] = useState<[Date, Date] | null>()

  // Membership filters
  const [categoryFilter, setCategoryFilter] = useState<Category[]>(["dildo", "anal", "bdsm", "clothing", "cosmetic"])

  useEffect(changeFilters, [nameFilter, sizeFilter, colorFilter, ratingFilter, priceFilter, purchaseDateFilter])

  function changeFilters() {
    var newFilters: FilterSet = {}

    // Keyword filters
    newFilters["name"] = [{ keyword: nameFilter }]
    newFilters["user_size"] = [{ keyword: sizeFilter }]
    newFilters["user_color"] = [{ keyword: colorFilter }]

    // Range filters
    newFilters["rating"] = [{ operation: "geq", value: ratingFilter[0] }, { operation: "leq", value: ratingFilter[1] }] as RangeFilter[]

    if (priceFilter) {
      newFilters["price"] = [{ operation: "geq", value: priceFilter[0] }, { operation: "leq", value: priceFilter[1] }] as RangeFilter[]
    }

    if (purchaseDateFilter) {
      newFilters["purchase_date"] = [{ operation: "geq", value: purchaseDateFilter[0] }, { operation: "leq", value: purchaseDateFilter[1] }] as RangeFilter[]
    }

    // Membership filters
    newFilters["category"] = [{ options: categoryFilter }] as MemberFilter[]

    console.log(newFilters)
    setFilters(newFilters)
  }

  return (
    <Stack>
      <TextInput
        label="Name"
        labelProps={{ fw: "bold", fz: "md" }}
        defaultValue={nameFilter}
        onChange={(e) => setNameFilter(e.currentTarget.value)}
      />
    </Stack>
  )
}

type FilterSet = {
  [attribute in FilterAttribute]?: Filter[];
}

type FilterAttribute = KeywordAttribute | RangeAttribute | MemberAttribute;
type KeywordAttribute = "name" | "user_size" | "user_color"
type RangeAttribute = "rating" | "price" | "purchase_date"
type MemberAttribute = "category"

type Filter = KeywordFilter | RangeFilter | MemberFilter

interface KeywordFilter {
  keyword: string;
}
interface RangeFilter {
  operation: "lt" | "leq" | "eq" | "gt" | "geq";
  value: string | number | Date;
}

interface MemberFilter {
  options: string[] | number[]
}

function applyFilters(item: Item, filters: FilterSet) {
  var pass = true
  for (const [attribute, attr_filters] of Object.entries(filters)) {
    var item_val = item[attribute as keyof Item]
    if (!item_val) { return false }

    for (const filter of attr_filters) {
      console.log(filter)
      console.log(`${item.name} passes ${filter}`)
      // Keyword filter
      if ("keyword" in filter && typeof item_val == "string") {
        pass = pass && item_val.toLowerCase().includes(filter["keyword"].toLowerCase())
      }

      // Value filter
      if (Array.isArray(filter)) {
        const op = filter[0]
        var filter_val = filter[1]
        let check_val: Date | string | number | boolean = item_val

        if (attribute.includes("date") && typeof item_val == "number") {
          filter_val = (new Date(filter_val))
          check_val = (new Date(item_val))
        }

        switch (op) {
          case "lt": pass = pass && check_val < filter_val; break;
          case "leq": pass = pass && check_val <= filter_val; break;
          case "eq": pass = pass && check_val == filter_val; break;
          case "gt": pass = pass && check_val > filter_val; break;
          case "geq": pass = pass && check_val >= filter_val; break;
        }
      }
    }
  }
  return pass
}
