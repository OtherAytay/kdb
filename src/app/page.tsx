'use client'
import { categoryDisplayName, displayCurrency, displayDate } from "@/app/utilities";
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Accordion, AccordionItem, ActionIcon, Anchor, AppShell, Autocomplete, Avatar, Badge, Burger, Button, Card, Center, Checkbox, CloseButton, Container, Divider, Group, HoverCard, Menu, Modal, NumberInput, RangeSlider, RangeSliderProps, RangeSliderValue, Rating, ScrollArea, SegmentedControl, Select, Stack, Text, TextInput, ThemeIcon, Title, Tooltip, useComputedColorScheme } from "@mantine/core";
import { IconCaretDownFilled, IconFilter, IconLayoutGrid, IconListDetails, IconPencil, IconRefresh, IconRefreshOff, IconRestore, IconShoppingCartStar, IconStarFilled, IconStarOff, IconTableDown, IconTableImport, IconTableMinus, IconTablePlus, IconTag, IconTagOff, IconTextCaption, IconTrash } from "@tabler/icons-react";
import _, { max, min, uniq } from 'lodash';
import { DataTable, useDataTableColumns } from "mantine-datatable";
import React, { forwardRef, useContext, useEffect, useMemo, useState } from "react";
import { Brand, Category, Item, categoryList } from "./kdb-types";

import { useDebouncedState, useDisclosure, useSessionStorage } from "@mantine/hooks";
import { deleteItems, fetchAll } from "./kdb";
import { CollapseContext, PageContext } from "./layout";
import { useForm } from "@mantine/form";
import { DatePickerInput } from "@mantine/dates";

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
  ), [items, brands, filters])

  return (
    <>
      <FilterPanel items={items} setFilters={setFilters} hide={collapseContext?.toggle} />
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
                  <Rating readOnly value={rating || 0} />
                </HoverCard.Target>
                <HoverCard.Dropdown>
                  <Text>{rating_note}</Text>
                </HoverCard.Dropdown>
              </HoverCard>
            )
          } else {
            return (
              <Rating readOnly />
            )
          }
        }
      },
      { accessor: 'price', resizable: true, draggable: true, toggleable: true, sortable: true, render: ({ price }) => price ? <Text>{displayCurrency(price)}</Text> : null },
      { accessor: 'purchase_date', resizable: true, draggable: true, toggleable: true, sortable: true, render: ({ purchase_date, wishlist }) => purchase_date ? <Text>{displayDate(purchase_date)}</Text> : wishlist ? <Center><Badge size="lg" color="yellow.5" radius="sm"><IconShoppingCartStar size={16}/> Wishlisted</Badge></Center> : null },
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

function FilterPanel({ items, setFilters, hide }: { items: Item[], setFilters: any, hide: any }) {
  const allFilterGroups = ["general", "purchase", "specifications"]
  const [openFilterGroups, setOpenFilterGroups] = useState<string[]>(allFilterGroups)
  const [continuousFilter, continuousFilterHandlers] = useDisclosure(false)

  // Filter data preprocessing (for ranges and options)

  const maxPrice = useMemo(() => {
    if (items) {
      let prices = items.map((i: Item) => i.price).filter((p) => p) as number[]
      return max(prices)
    }
  }, [items])

  const rangePurchaseDate = useMemo(() => {
    if (items) {
      let purchaseDates = items.map((i: Item) => i.purchase_date).filter((p) => p) as Date[]
      return [new Date(min(purchaseDates) as Date), new Date(max(purchaseDates) as Date)]
    }
  }, [items])

  const sizes: string[] = useMemo(() => uniq(items?.flatMap((i: Item) => [i.manufacturer_size, i.user_size]).filter((i) => i)) as string[], [items])
  const colors: string[] = useMemo(() => uniq(items?.flatMap((i: Item) => [i.manufacturer_color, i.user_color]).filter((i) => i)) as string[], [items])

  // Form management

  const filterForm = useForm({
    initialValues: {
      name: "",
      category: categoryList.map((c) => c.value),
      brand: "",
      description: "",
      rating: [1, 5],
      rating_note: "",
      price: [0, 100],
      purchase_date: [new Date(0), new Date(0)],
      wishlist: ["purchased", "wishlisted"],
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
      wishlist: { options: values.wishlist },
      user_size: { keyword: values.size },
      manufacturer_size: { keyword: values.size },
      user_color: { keyword: values.color },
      manufacturer_color: { keyword: values.color },
    }),
    // doesn't work, fallback to useEffect
    // onValuesChange: 
  })

  useEffect(() => {
    if (maxPrice && rangePurchaseDate) {
      filterForm.setInitialValues({
        name: "",
        category: categoryList.map((c) => c.value),
        brand: "",
        description: "",
        rating: [1, 5],
        rating_note: "",
        price: [0, maxPrice as number],
        purchase_date: rangePurchaseDate as Date[],
        wishlist: ["purchased", "wishlisted"],
        size: "",
        color: "",
      })
      filterForm.reset()
    }
  }, [items])

  useEffect(() => {
    if (continuousFilter) {
      setFilters(filterForm.getTransformedValues())
    }
  }, [continuousFilter, filterForm.values]) // don't include filterForm

  // Workaround for hydration errors associated with filter initialization
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  if (!hydrated) { return }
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
                <RangeFilterInput
                  min={1}
                  max={5}
                  label="Rating"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  marks={[{ value: 1 }, { value: 2 }, { value: 3 }, { value: 4 }, { value: 5 }]}
                  decimalScale={0}
                  {...filterForm.getInputProps('rating')} />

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
              <Stack>
                {/* Price */}
                <RangeFilterInput
                  min={0}
                  max={maxPrice || 100}
                  step={0.01}
                  label="Price"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  autoMark={5}
                  prefix="$"
                  decimalScale={2}
                  {...filterForm.getInputProps('price')}
                />

                {/* Purchase Date */}
                <DatePickerInput
                  type="range"
                  label="Purchase Date"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  {...filterForm.getInputProps('purchase_date')}
                />

                {/* Wishlist */}
                <Checkbox.Group
                  label="Wishlist"
                  labelProps={{ fz: "xl", mb: "sm" }}
                  {...filterForm.getInputProps('wishlist')}>
                  <Stack gap="xs">
                    <Checkbox size="lg" label="Purchased" value="purchased" />
                    <Checkbox size="lg" label="Wishlisted" value="wishlisted" />
                  </Stack>
                </Checkbox.Group>
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>
          <Accordion.Item value="specifications">
            <Accordion.Control><Text fz="xl" fw="bold">Specifications</Text></Accordion.Control>
            <Accordion.Panel>
              <Stack>
                {/* Size */}
                <Autocomplete
                  label="Size"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  placeholder="Small"
                  data={sizes}
                  {...filterForm.getInputProps('size')}
                />

                {/* Color */}
                <Autocomplete
                  label="Color"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  placeholder="Silver"
                  data={colors}
                  {...filterForm.getInputProps('color')}
                />
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </AppShell.Section>
      <AppShell.Section pt="xs">
        <Group gap="xs" grow preventGrowOverflow={false} wrap="nowrap">
          <ActionIcon.Group flex="0">
            <Tooltip label="Collapse all filter groups">
              <ActionIcon size="lg" onClick={() => setOpenFilterGroups([])}><IconTableMinus /></ActionIcon>
            </Tooltip>
            <Tooltip label="Expand all filter groups">
              <ActionIcon size="lg" title="Expand filter groups" onClick={() => setOpenFilterGroups(allFilterGroups)}><IconTablePlus /></ActionIcon>
            </Tooltip>
          </ActionIcon.Group>
          <Button disabled={continuousFilter} leftSection={<IconFilter />} onClick={() => setFilters(filterForm.getTransformedValues())}>Apply</Button>
          <Tooltip label={continuousFilter ? "Updating filters automatically" : "Updating filters on demand"}>
            <ActionIcon
              size="lg"
              color={continuousFilter ? "green" : "red"}
              variant={continuousFilter ? "filled" : "outline"}
              onClick={continuousFilterHandlers.toggle}>
              {continuousFilter ? <IconRefresh /> : <IconRefreshOff />}
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Reset filters">
            <ActionIcon
              size="lg"
              color="red"
              variant="subtle"
              disabled={!filterForm.isDirty()}
              onClick={filterForm.reset}>
              <IconRestore />
            </ActionIcon>
          </Tooltip>
        </Group>
      </AppShell.Section>
    </AppShell.Navbar>
  )
}

interface RangeFilterInputProps {
  min: number;
  max: number;
  step?: number;
  minRange?: number;
  marks?: { value: number, label?: React.ReactNode }[]
  autoMark?: number
  label?: string;
  labelProps?: any;
  description?: string;
  prefix?: string;
  decimalScale?: number;

  // Input Props
  value?: [number, number];
  defaultValue?: [number, number];
  onChange?: (value: RangeSliderValue) => void;
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
}

function RangeFilterInput({ min, max, step, minRange, marks, autoMark, label, labelProps, description, prefix, decimalScale, value, defaultValue, onChange, onFocus, onBlur, error }: RangeFilterInputProps) {

  let autoMarks = marks
  if (autoMark) {
    let interval = (max - min) / (autoMark - 1)
    autoMarks = []
    for (let i = 0; i <= autoMark; i++) {
      autoMarks.push({ value: interval * i })
    }
  }

  function changeLow(low: string | number) {
    let lowValue = typeof low == "string" ? parseFloat(low) : low
    if (onChange) {
      onChange([lowValue, value ? value[1] : max])
    }
  }

  function changeHigh(high: string | number) {
    let highValue = typeof high == "string" ? parseFloat(high) : high
    if (onChange) {
      onChange([value ? value[0] : min, highValue])
    }
  }

  return (
    <Stack gap={0}>
      <Text {...labelProps}>{label}</Text>
      <Text c="dimmed">{description}</Text>
      <RangeSlider
        min={min}
        max={max}
        minRange={minRange || 0}
        step={step || 1}
        label={null}
        marks={autoMarks}
        mb="xs"
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
      />
      <Group gap="xs" wrap="nowrap">
        <NumberInput
          min={min}
          max={value ? value[1] : max}
          step={step || 1}
          prefix={prefix}
          decimalScale={decimalScale}
          value={value ? value[0] : undefined}
          defaultValue={defaultValue ? defaultValue[0] : undefined}
          onChange={changeLow}
        />
        <NumberInput
          min={value ? value[0] : min}
          max={max}
          step={step || 1}
          prefix={prefix}
          decimalScale={decimalScale}
          value={value ? value[1] : undefined}
          defaultValue={defaultValue ? defaultValue[1] : undefined}
          onChange={changeHigh} />
      </Group>
      {error && <Text c="red">{error}</Text>}
    </Stack>
  )
}

// interface DateRangeFilterInputProps {
//   min: Date;
//   max: Date;
//   step?: number;
//   minRange?: number;
//   marks?: { value: Date, label?: React.ReactNode }[]
//   autoMark?: number
//   label?: string;
//   labelProps?: any;
//   description?: string;
//   prefix?: string;

//   // Input Props
//   value?: [number, number];
//   defaultValue?: [number, number];
//   onChange?: (value: RangeSliderValue) => void;
//   onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
//   onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
//   error?: string;
// }

// function DateRangeFilterInput({ min, max, step, minRange, marks, autoMark, label, labelProps, description, prefix, value, defaultValue, onChange, onFocus, onBlur, error }: DateRangeFilterInputProps) {

//   let autoMarks = marks
//   if (autoMark) {
//     let interval: number = (max.getTime() - min.getTime()) / (autoMark - 1)
//     autoMarks = []
//     for (let i = 0; i <= autoMark; i++) {
//       autoMarks.push({ value: interval * i })
//     }
//   }

//   function changeLow(low: string | number) {
//     let lowValue = typeof low == "string" ? parseInt(low) : low
//     if (onChange) {
//       onChange([lowValue, value ? value[1] : max])
//     }
//   }

//   function changeHigh(high: string | number) {
//     let highValue = typeof high == "string" ? parseInt(high) : high
//     if (onChange) {
//       onChange([value ? value[0] : min, highValue])
//     }
//   }

//   return (
//     <Stack gap={0}>
//       <Text {...labelProps}>{label}</Text>
//       <Text c="dimmed">{description}</Text>
//       <RangeSlider
//         min={min.getTime()}
//         max={max.getTime()}
//         minRange={minRange || 0}
//         step={step || 1}
//         showLabelOnHover={false}
//         marks={autoMarks}
//         mb="xs"
//         value={value}
//         defaultValue={defaultValue}
//         onChange={onChange}
//         onFocus={onFocus}
//         onBlur={onBlur}
//       />
//       <Group grow gap="xs" wrap="nowrap">
//         <DatePickerInput
//           value={value ? value[0] : undefined}
//           defaultValue={defaultValue}
//         />
//         <DatePickerInput
//           value={value ? value[1] : undefined}
//         />
//       </Group>
//       {error && <Text c="red">{error}</Text>}
//     </Stack>
//   )
// }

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
type KeywordAttribute = "name" | "brand" | "description" | "user_size" | "user_color" | "manufacturer_size" | "manufacturer_color" | ""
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
  console.log(filters)
  var sizePass = filters.user_size || filters.manufacturer_size ? false : true
  var colorPass = filters.user_color || filters.manufacturer_color ? false : true
  for (const [attribute, filter] of Object.entries(filters)) {
    let item_val = null
    if (attribute == "brand") {
      if (brand) {
        item_val = brand.name
      } else { continue }
    } else if (attribute == "wishlist") {
        if (item.wishlist) {
          item_val = "wishlisted"
        } else if (item.purchase_date) {
          item_val = "purchased"
        } else {
          item_val = ""
        }
    } else {
      item_val = item[attribute as keyof Item]
    }

    const skipEmpty = ["description", "user_size", "user_color", "manufacturer_size", "manufacturer_color"]
    if (item_val == undefined || item_val == null) { continue }
    if (item_val == "" && !skipEmpty.includes(attribute)) { continue }

    // Range filter
    if (Array.isArray(filter)) {
      for (const end of filter) {
        if (!end.value) { continue }

        var filter_val = end.value
        let check_val: Date | string | number | boolean = item_val

        if (attribute.includes("date") && typeof item_val != "boolean") {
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
      if (["user_size", "manufacturer_size"].includes(attribute)) {
        sizePass = sizePass || item_val.toLowerCase().includes(filter["keyword"].toLowerCase())
      } else if (["user_color", "manufacturer_color"].includes(attribute)) {
        colorPass = colorPass || item_val.toLowerCase().includes(filter["keyword"].toLowerCase())
      } else {
        pass = pass && item_val.toLowerCase().includes(filter["keyword"].toLowerCase())
      }

      // Member filter
    } else if ("options" in filter) {
      pass = pass && filter.options.includes(item_val as string | number)
    }
    console.log(`${attribute}: ${pass} - value: ${item_val}`)
  }

  return pass && sizePass && colorPass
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