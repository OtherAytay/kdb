'use client'
import { categoryDisplayName, displayCurrency, displayDate } from "@/app/utilities";
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Anchor, AppShell, Avatar, Badge, Burger, Button, Card, Center, Container, Group, HoverCard, Menu, Modal, SegmentedControl, Select, Stack, Text, TextInput, ThemeIcon, Title } from "@mantine/core";
import { IconCaretDownFilled, IconLayoutGrid, IconListDetails, IconPencil, IconStarFilled, IconStarOff, IconTag, IconTagOff, IconTextCaption, IconTrash } from "@tabler/icons-react";
import _ from 'lodash';
import { DataTable, useDataTableColumns } from "mantine-datatable";
import { useContext, useEffect, useMemo, useState } from "react";
import { Brand, Category, Item } from "./kdb-types";

import { useDebouncedState, useDisclosure, useSessionStorage } from "@mantine/hooks";
import { deleteItems, fetchAll } from "./kdb";
import { CollapseContext, PageContext } from "./layout";

type TableType = "items" | "brands" | "fields"

export default function Home() {
  const [table, setTable] = useState<TableType>("items");
  const [view, setView] = useState("list");


  const [sort, setSort] = useState({
    columnAccessor: 'id',
    direction: 'asc',
  })
  const [filters, setFilters] = useState<FilterSet>({} as FilterSet)
  const [items, setItems] = useSessionStorage<Item[]>({ key: 'items', getInitialValueInEffect: true })

  useEffect(() => {
    fetchAll().then(() => setItems(JSON.parse(sessionStorage["items"])))
  }, [])

  const [selected, setSelected] = useState([])
  const [confirmDelete, confirmDeleteHandlers] = useDisclosure(false)
  const [deleteLoading, deleteLoadingHandlers] = useDisclosure(false)

  const collapseContext: CollapseContext | null = useContext(PageContext)

  function deleteSelected() {
    deleteLoadingHandlers.open()
    if (table == "items") {
      deleteItems(selected).then(() => {
        setItems(JSON.parse(sessionStorage["items"]))
        confirmDeleteHandlers.close()
        deleteLoadingHandlers.close()
      })
    }
  }

  return (
    <>
      <AppShell.Navbar p="sm">
        <FilterPanel filters={filters} setFilters={setFilters} />
      </AppShell.Navbar>
      <AppShell.Main mt="md">
        <Container size="xl">
          <Stack>
            <Card p="sm" py="xs" withBorder>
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
                  onChange={(value) => setTable(value as TableType)}
                  allowDeselect={false}
                  variant="filled"
                  maw={100}
                  data={[
                    { label: "Items", value: "items" },
                    { label: "Brands", value: "brands", disabled: true },
                    { label: "Fields", value: "fields", disabled: true }
                  ]}
                />
                <Menu>
                  <Menu.Target>
                    <Button loading={deleteLoading} disabled={selected.length == 0}>Actions <IconCaretDownFilled /></Button>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item color="red" leftSection={<IconTrash size={16} />} onClick={confirmDeleteHandlers.open}>Delete</Menu.Item>

                    <Menu.Divider />
                    <Menu.Label>Labels</Menu.Label>
                    <Menu.Item color="yellow" disabled leftSection={<IconTag />}>Add Label</Menu.Item>
                    <Menu.Item color="yellow" disabled leftSection={<IconTagOff />}>Remove Label</Menu.Item>

                    <Menu.Divider />
                    <Menu.Label>Bulk Edit</Menu.Label>
                    <Menu.Item color="blue" disabled leftSection={<IconPencil size={16} />}>Edit Field</Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </Group>
            </Card>
            {view == "list" ? <ItemTable items={items} selected={selected} setSelected={setSelected} sort={sort} setSort={setSort} /> : null}
          </Stack>
        </Container>
        <ConfirmDeleteModal type={table} count={selected.length} deleteHandler={deleteSelected} opened={confirmDelete} onClose={confirmDeleteHandlers.close} />
      </AppShell.Main>
    </>
  );
}

function ItemTable({ items, selected, setSelected, sort, setSort }:
  { items: Item[], selected: Item[], setSelected: any, sort: any, setSort: any }) {

  const sortedItems = useMemo(() => sort.direction == "asc" ? _.sortBy(items, sort.columnAccessor) : _.sortBy(items, sort.columnAccessor).toReversed(), [items, sort])

  const [brands, setBrands] = useSessionStorage<Brand[]>({ key: 'brands' })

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
                  <RatingBadge rating={rating} />
                </HoverCard.Target>
                <HoverCard.Dropdown>
                  <Text>{rating_note}</Text>
                </HoverCard.Dropdown>
              </HoverCard>
            )
          } else {
            return (
              <RatingBadge rating={rating} />
            )
          }
        }
      },
      { accessor: 'price', resizable: true, draggable: true, toggleable: true, sortable: true, render: ({ price }) => price ? <Text>{displayCurrency(price)}</Text> : null },
      { accessor: 'purchase_date', resizable: true, draggable: true, toggleable: true, sortable: true, render: ({ purchase_date }) => purchase_date ? <Text>{displayDate(purchase_date)}</Text> : null },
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
      idAccessor="_id"

      records={sortedItems}
      sortStatus={sort}
      onSortStatusChange={setSort}

      bodyRef={bodyRef}
      columns={effectiveColumns}
      storeColumnsKey="items"
    />
  )
}

function RatingBadge({ rating }: { rating: number | undefined }) {
  if (rating && rating > 0) {
    return (
      <Center>
        <Badge size="lg" radius="sm" color="yellow.5">
          <Group gap={1}>
            <Text fw="bold">{rating}</Text>
            <IconStarFilled size={16} />
          </Group>
        </Badge>
      </Center>
    )
  } else {
    return (
      <Center>
        <Badge size="lg" radius="sm" color="red">
          <Center>
            <IconStarOff size={16} />
          </Center>
        </Badge>
      </Center>
    )
  }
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

function ConfirmDeleteModal({ type, count, deleteHandler, opened, onClose }: { type: TableType, count: number, deleteHandler: any, opened: boolean, onClose: any }) {

  return (
    <Modal opened={opened} onClose={onClose} title={<Title order={2} fz="h3" tt="capitalize">{`Delete ${type}`}</Title>} >
      <Stack>
        <Text>
          Please confirm that you would like to delete <strong>{count} {type}</strong>.
          This action <strong>cannot</strong> be undone
        </Text>
        <Button color="red" leftSection={<IconTrash />} onClick={deleteHandler}>Delete</Button>
      </Stack>

    </Modal>
  )
}