'use client'
import { categoryDisplayName, displayCurrency, displayDate } from "@/app/utilities";
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Accordion, AccordionItem, ActionIcon, Anchor, AppShell, Avatar, Badge, Burger, Button, Card, Center, Checkbox, CloseButton, Container, Divider, Group, HoverCard, Menu, Modal, NumberInput, RangeSlider, ScrollArea, SegmentedControl, Select, Stack, Text, TextInput, ThemeIcon, Title, Tooltip, useComputedColorScheme } from "@mantine/core";
import { IconCaretDownFilled, IconFilter, IconLayoutGrid, IconListDetails, IconPencil, IconRefresh, IconRefreshOff, IconStarFilled, IconStarOff, IconTableDown, IconTableImport, IconTableMinus, IconTablePlus, IconTag, IconTagOff, IconTextCaption, IconTrash } from "@tabler/icons-react";
import _ from 'lodash';
import { DataTable, useDataTableColumns } from "mantine-datatable";
import React, { forwardRef, useContext, useEffect, useMemo, useState } from "react";
import { Brand, Category, Item, categoryList } from "./kdb-types";

import { useDebouncedState, useDisclosure, useSessionStorage } from "@mantine/hooks";
import { deleteItems, fetchAll } from "./kdb";
import { CollapseContext, PageContext } from "./layout";
import { useForm } from "@mantine/form";

type TableType = "items" | "brands" | "fields"

export default function Home() {
  const colorScheme = useComputedColorScheme()

  const [table, setTable] = useState<TableType>("items");
  const [view, setView] = useState("list");

  const [sort, setSort] = useState({
    columnAccessor: 'id',
    direction: 'asc',
  })

  const [items, setItems] = useSessionStorage<Item[]>({ key: 'items', getInitialValueInEffect: true })
  const [brands, setBrands] = useSessionStorage<Brand[]>({ key: 'brands', getInitialValueInEffect: true })

  useEffect(() => {
    fetchAll().then(() => {
      setItems(JSON.parse(sessionStorage["items"]))
      setBrands(JSON.parse(sessionStorage["brands"]))
    })
  }, [setItems, setBrands])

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

  const [filters, setFilters] = useDebouncedState<FilterSet>({} as FilterSet, 500)
  const filteredItems = useMemo(() => (
    items?.filter((item: Item) => {
      let brand = brands?.filter((b: Brand) => b._id == item.brand_id)[0]
      return applyFilters(item, brand, filters)
    })
  ), [items, filters])

  return (
    <>
      <FilterPanel setFilters={setFilters} hide={collapseContext?.toggle} />
      <AppShell.Main mt="md">
        <Container size="xl">
          <Stack>
            <Card p="sm" py="xs" withBorder bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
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
            {view == "list" ? <ItemTable items={filteredItems} brands={brands} selected={selected} setSelected={setSelected} sort={sort} setSort={setSort} /> : null}
          </Stack>
        </Container>
        <ConfirmDeleteModal type={table} count={selected.length} deleteHandler={deleteSelected} opened={confirmDelete} onClose={confirmDeleteHandlers.close} />
      </AppShell.Main>
    </>
  );
}

function ItemTable({ items, brands, selected, setSelected, sort, setSort }:
  { items: Item[], brands: Brand[], selected: Item[], setSelected: any, sort: any, setSort: any }) {

  const sortedItems = useMemo(() => sort.direction == "asc" ? _.sortBy(items, sort.columnAccessor) : _.sortBy(items, sort.columnAccessor).toReversed(), [items, sort])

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
              <HoverCard withinPortal width="15rem">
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
      { accessor: 'user_color', resizable: true, draggable: true, toggleable: true },
      { accessor: 'manufacturer_size', resizable: true, draggable: true, toggleable: true },
      { accessor: 'manufacturer_color', resizable: true, draggable: true, toggleable: true },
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

const RatingBadge = forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'> & { rating: number | undefined }>((props: any, ref) => {
  if (props.rating && props.rating > 0) {
    return (
      <Center ref={ref} {...props}>
        <Badge size="lg" radius="sm" color="yellow.5">
          <Group gap={1}>
            <Text fw="bold">{props.rating}</Text>
            <IconStarFilled size={16} />
          </Group>
        </Badge>
      </Center>
    )
  } else {
    return (
      <Center ref={ref} {...props}>
        <Badge size="lg" radius="sm" color="red">
          <Center>
            <IconStarOff size={16} />
          </Center>
        </Badge>
      </Center>
    )
  }
})
RatingBadge.displayName = "RatingBadge"

function FilterPanel({ setFilters, hide }: { setFilters: any, hide: any }) {
  const allFilterGroups = ["general", "purchase",]
  const [openFilterGroups, setOpenFilterGroups] = useState<string[]>(allFilterGroups)
  const [continuousFilter, continuousFilterHandlers] = useDisclosure(false)

  const filterForm = useForm({
    initialValues: {
      name: "",
      category: categoryList.map((c) => c.value),
      brand: "",
      description: "",
      rating: [1, 5],
      rating_note: "",
      price: [null, null],
      purchase_date: [null, null],
      size: "",
      color: "",
    },
    transformValues: (values) => ({
      name: { keyword: values.name },
      category: { options: values.category },
      brand: { keyword: values.brand },
      description: { keyword: values.description },
      rating: [{ operation: "geq", value: values.rating[0] }, { operation: "leq", value: values.rating[1] }],
      rating_note: { keyword: values.rating_note },
      price: [{ operation: "geq", value: values.price[0] }, { operation: "leq", value: values.price[1] }],
      purchase_date: [{ operation: "geq", value: values.purchase_date[0] }, { operation: "leq", value: values.purchase_date[1] }],
      size: { keyword: values.size },
      color: { keyword: values.color },
    }),
    // doesn't work, fallback to useEffect
    // onValuesChange: 
  })

  useEffect(() => {
    if (continuousFilter) {
      setFilters(filterForm.getTransformedValues())
    }
  }, [continuousFilter, filterForm.values]) // don't include filterForm

  return (
    <AppShell.Navbar p="sm">
      <AppShell.Section mb="sm">
        <Group align="end" grow preventGrowOverflow={false}>
          <Title ta="center" order={2}>Filters</Title>
          <CloseButton hiddenFrom="sm" size="lg" flex="0" onClick={hide} />
        </Group>
      </AppShell.Section>
      {/* <Divider mb="sm" /> */}
      <AppShell.Section grow component={ScrollArea} offsetScrollbars>
        <Accordion variant="contained" multiple value={openFilterGroups} onChange={setOpenFilterGroups} radius="md">
          <Accordion.Item value="general">
            <Accordion.Control><Text fz="xl" fw="bold">General</Text></Accordion.Control>
            <Accordion.Panel>
              <Stack>
                {/* Item Name */}
                <TextInput
                  label="Item Name"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  placeholder="Dildinator 3000"
                  {...filterForm.getInputProps('name')}
                />

                {/* Category */}
                <Checkbox.Group
                  defaultValue={categoryList.map((c) => c.value)}
                  label="Category"
                  labelProps={{ fz: "xl", mb: "sm" }}
                  {...filterForm.getInputProps('category')}
                >
                  <Stack gap="xs">
                    {categoryList.map((category) => (
                      <Checkbox size="lg" key={category.value} label={category.label} value={category.value} />
                    ))}
                  </Stack>
                </Checkbox.Group>

                {/* Brand Name */}
                <TextInput
                  label="Brand Name"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  placeholder="DildoStore"
                  {...filterForm.getInputProps('brand')}
                />

                {/* Description */}
                <TextInput
                  label="Description"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  placeholder="Search descriptions..."
                  {...filterForm.getInputProps('description')}
                />

                {/* Rating */}
                <Text fw={600} fz="lg" mb="sm">Rating</Text>
                <RangeSlider
                  min={1}
                  max={5}
                  minRange={0}
                  step={1}
                  labelAlwaysOn
                  marks={[{ value: 1 }, { value: 2 }, { value: 3 }, { value: 4 }, { value: 5 }]} 
                  {...filterForm.getInputProps('rating')} />
                {/* <RangeFilterInput label="Rating" labelProps={{ fw: 600, fz: "lg", mb: "xs" }}/> */}

                {/* Rating Note */}
                <TextInput
                  label="Rating Note"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  placeholder="Search rating notes..."
                  {...filterForm.getInputProps('rating_note')}
                />
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>
          <Accordion.Item value="purchase">
            <Accordion.Control><Text fz="xl" fw="bold">Purchase</Text></Accordion.Control>
            <Accordion.Panel>

            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </AppShell.Section>
      <AppShell.Section pt="xs">
        <Group grow preventGrowOverflow={false} wrap="nowrap">
          <ActionIcon.Group flex="0">
            <ActionIcon size="lg" title="Collapse filter groups" onClick={() => setOpenFilterGroups([])}><IconTableMinus /></ActionIcon>
            <ActionIcon size="lg" title="Expand filter groups" onClick={() => setOpenFilterGroups(allFilterGroups)}><IconTablePlus /></ActionIcon>
          </ActionIcon.Group>
          <Group gap="xs" preventGrowOverflow={false} wrap="nowrap">
            <Button disabled={continuousFilter} leftSection={<IconFilter />} onClick={() => setFilters(filterForm.getTransformedValues())}>Apply Filters</Button>
            <Tooltip label={continuousFilter ? "Updating filters automatically" : "Updating filters on demand"}>
              <ActionIcon
                size="lg"
                color={continuousFilter ? "green" : "red"}
                variant={continuousFilter ? "filled" : "outline"}
                onClick={continuousFilterHandlers.toggle}>
                {continuousFilter ? <IconRefresh /> : <IconRefreshOff />}
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>
      </AppShell.Section>
    </AppShell.Navbar>
  )
}

function RangeFilterInput({ label, labelProps, description }: { label?: string, labelProps?: any, description?: string }) {


  return (
    <Stack gap={0}>
      <Text {...labelProps}>{label}</Text>
      <Group gap="xs" wrap="nowrap">
        <NumberInput min={0} />
        <NumberInput />
      </Group>
    </Stack>

  )
}

interface FilterFormType {
  name: KeywordValue
  category: MemberValue
  brand: KeywordValue
  description: KeywordValue
  rating: RangeValue
  price: RangeValue
  purchase_date: RangeValue
  size: KeywordValue
  color: KeywordValue
  // properties later
}

type FilterSet = {
  [attribute in FilterAttribute]?: Filter;
}

type FilterAttribute = KeywordAttribute | RangeAttribute | MemberAttribute;
type KeywordAttribute = "name" | "brand" | "description" | "size" | "color" | ""
type KeywordValue = string
type RangeAttribute = "rating" | "price" | "purchase_date" | ""
type RangeValue = [RangeValueEnd, RangeValueEnd]
type RangeValueEnd = string | number | Date | null
type MemberAttribute = "category" | ""
type MemberValue = string[] | number[]

type Filter = KeywordFilter | RangeFilter | MemberFilter

interface KeywordFilter {
  keyword: string;
}

type RangeFilter = [RangeFilterEnd, RangeFilterEnd]
interface RangeFilterEnd {
  operation: "lt" | "leq" | "eq" | "gt" | "geq";
  value: string | number | Date | null;
}

interface MemberFilter {
  options: (string | number)[]
}

function applyFilters(item: Item, brand: Brand, filters: FilterSet) {
  var pass = true
  for (const [attribute, filter] of Object.entries(filters)) {
    let item_val = null
    if (attribute == "brand") {
      item_val = brand.name
    } else {
      item_val = item[attribute as keyof Item]
    }

    if (item_val == undefined || item_val == null) { continue }
    if (item_val == "" && !["description"].includes(attribute)) { continue }

    // Range filter
    if (Array.isArray(filter)) {
      for (const end of filter) {
        if (!end.value) { continue }

        var filter_val = end.value
        let check_val: Date | string | number | boolean = item_val

        if (attribute.includes("date") && typeof item_val == "number") {
          filter_val = (new Date(filter_val))
          check_val = (new Date(item_val))
        }

        switch (end.operation) {
          case "lt": pass = pass && check_val < filter_val; break;
          case "leq": pass = pass && check_val <= filter_val; break;
          case "eq": pass = pass && check_val == filter_val; break;
          case "gt": pass = pass && check_val > filter_val; break;
          case "geq": pass = pass && check_val >= filter_val; break;
        }
      }

      // Keyword filter
    } else if ("keyword" in filter && typeof item_val == "string") {
      pass = pass && item_val.toLowerCase().includes(filter["keyword"].toLowerCase())

      // Member filter
    } else if ("options" in filter) {
      pass = pass && filter.options.includes(item_val as string | number)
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