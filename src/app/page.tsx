'use client'
import { categoryDisplayName, deseralizeItems, displayCurrency, displayDate, median, medianBy } from "@/app/utilities";
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Accordion, ActionIcon, Anchor, AppShell, Autocomplete, Avatar, Badge, Burger, Button, Card, Center, Checkbox, CloseButton, Container, Group, InputVariant, Menu, NumberInput, RangeSlider, RangeSliderValue, Rating, ScrollArea, SegmentedControl, Select, Space, Stack, Switch, Text, TextInput, ThemeIcon, Title, Tooltip, useComputedColorScheme } from "@mantine/core";
import { IconCaretDownFilled, IconChartBarOff, IconChartBarPopular, IconFilter, IconFilterOff, IconLayoutGrid, IconListDetails, IconPencil, IconRefresh, IconRefreshOff, IconRestore, IconShoppingCartStar, IconTableMinus, IconTablePlus, IconTag, IconTagOff, IconTextCaption, IconTrash } from "@tabler/icons-react";
import _, { debounce, max, mean, meanBy, min, sumBy, uniq } from 'lodash';
import { DataTable, useDataTableColumns } from "mantine-datatable";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { Brand, Item, Label, LabelCategory, TableType, categoryList } from "./kdb-types";

import { DatePickerInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { useDebouncedState, useDisclosure, useSessionStorage } from "@mantine/hooks";
import { ConfirmDeleteModal } from "./components/ConfirmDeleteModal";
import { CategoryCountDistribution, CategorySpendingDistribution, CumulativeCount, CumulativeSpending, MonthlyCount, MonthlySpending } from "./components/analytics";
import { deleteItems, fetchAll } from "./kdb";
import { CollapseContext, PageContext } from "./layout";
import { LabelModal } from "./components/LabelModal";
import { ItemLabels } from "./components/ItemLabels";

export default function Home() {
  const colorScheme = useComputedColorScheme()

  const [table, setTable] = useState<TableType>("items");
  const [view, setView] = useState("list");

  const [sort, setSort] = useState({
    columnAccessor: 'id',
    direction: 'asc',
  })

  const [items, setItems] = useSessionStorage<Item[]>({ key: 'items', getInitialValueInEffect: true, deserialize: deseralizeItems })
  const [brands, setBrands] = useSessionStorage<Brand[]>({ key: 'brands', getInitialValueInEffect: true })
  const [labels, setLabels] = useSessionStorage<Label[]>({ key: 'labels', getInitialValueInEffect: true })
  const [labelCategories, setLabelCategories] = useSessionStorage<LabelCategory[]>({ key: 'label_categories', getInitialValueInEffect: true })

  function reloadCache() {
    setItems(deseralizeItems(sessionStorage["items"]))
    setBrands(JSON.parse(sessionStorage["brands"]))
    setLabels(JSON.parse(sessionStorage["labels"]))
    setLabelCategories(JSON.parse(sessionStorage["label_categories"]))
  }

  useEffect(() => {
    fetchAll().then(() => {
      reloadCache()
    })
  }, [setItems, setBrands, setLabels, setLabelCategories])

  const [selected, setSelected] = useState([])
  const [confirmDelete, confirmDeleteHandlers] = useDisclosure(false)
  const [deleteLoading, deleteLoadingHandlers] = useDisclosure(false)
  const [labelModalOpened, labelModalHandlers] = useDisclosure(false);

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

  // Filter management
  const [filters, setFilters] = useDebouncedState<FilterSet>({} as FilterSet, 500)

  const filteredItems = useMemo(() => (
    items?.filter((item: Item) => {
      let brand = brands?.filter((b: Brand) => b._id == item.brand_id)[0]
      return applyFilters(item, brand, filters)
    })
  ), [items, brands, filters])

  return (
    <>
      <FilterPanel items={items} brands={brands} setFilters={setFilters} hide={collapseContext?.toggleFilters} />
      <AnalyticsPanel items={filteredItems} visible={collapseContext?.analyticsOpened} hide={collapseContext?.toggleAnalytics} />
      <AppShell.Main mt="md">
        <Container fluid>
          <Stack>
            <Card p="sm" py="xs" withBorder bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
              <Group grow preventGrowOverflow={false}>
                <Group>
                  <Switch
                    checked={collapseContext?.filtersOpened}
                    onChange={collapseContext?.toggleFilters}
                    size="lg"
                    radius="sm"
                    onLabel={<IconFilter />}
                    offLabel={<IconFilterOff />} />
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
                      <Menu.Item color="yellow" leftSection={<IconTag />} onClick={labelModalHandlers.open}>Manage Labels</Menu.Item>

                      <Menu.Divider />
                      <Menu.Label>Bulk Edit</Menu.Label>
                      <Menu.Item color="blue" disabled leftSection={<IconPencil size={16} />}>Edit Field</Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                </Group>
                <Group flex='0'>
                  <Switch
                    checked={collapseContext?.analyticsOpened}
                    onChange={collapseContext?.toggleAnalytics}
                    size="lg"
                    radius="sm"
                    onLabel={<IconChartBarPopular />}
                    offLabel={<IconChartBarOff />} />
                </Group>
              </Group>
            </Card>
            {view == "list" ? <ItemTable items={filteredItems} brands={brands} labels={labels} labelCategories={labelCategories} labelModalOpened={labelModalOpened} labelModalClose={labelModalHandlers.close} selected={selected} setSelected={setSelected} sort={sort} setSort={setSort} reload={reloadCache} /> : null}
          </Stack>
        </Container>
        <ConfirmDeleteModal type={table} count={selected.length} deleteHandler={deleteSelected} opened={confirmDelete} onClose={confirmDeleteHandlers.close} />
      </AppShell.Main>
    </>
  );
}

function ItemTable({ items, brands, labels, labelCategories, labelModalOpened, labelModalClose, selected, setSelected, sort, setSort, reload }:
  { items: Item[], brands: Brand[], labels: Label[], labelCategories: LabelCategory[], labelModalOpened: boolean, labelModalClose: any, selected: Item[], setSelected: any, sort: any, setSort: any, reload: any }) {
  const colorScheme = useComputedColorScheme()
  const sortedItems = useMemo(() => sort.direction == "asc" ? _.sortBy(items, sort.columnAccessor) : _.sortBy(items, sort.columnAccessor).toReversed(), [items, sort])

  const [bodyRef] = useAutoAnimate<HTMLTableSectionElement>();
  const { effectiveColumns } = useDataTableColumns<Item>({
    key: "items",
    columns: [
      {
        accessor: 'name', title: 'Name', sortable: true, width: "20rem", resizable: true, draggable: true, render: ({ _id, name, image }, idx) => (
          <Group key={idx} wrap="nowrap">
            <Avatar src={image} radius="sm" />
            <Anchor href={"/item/" + _id}>{name}</Anchor>
          </Group>
        ), footer: <Text>{items?.length} Items</Text>
      },
      { accessor: 'category', sortable: true, resizable: true, draggable: true, toggleable: true, render: ({ category }) => categoryDisplayName[category] },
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
        accessor: 'labels', width: 300,
        render: (item: any) => <ItemLabels assignedLabels={item.labels} labels={labels} labelCategories={labelCategories} />
      },
      {
        accessor: 'description', resizable: true, draggable: true, toggleable: true, render: ({ description }) => {
          if (description) {
            return (
              <Tooltip
                label={<Text c={colorScheme == "dark" ? "white" : "black"}>{description}</Text>}
                multiline
                maw="15rem"
                events={{ hover: true, focus: false, touch: true }}
                color={colorScheme == "dark" ? "dark" : "white"}>
                <Center>
                  <ThemeIcon size="lg" color="green" radius="sm"><IconTextCaption /></ThemeIcon>
                </Center>
              </Tooltip>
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
        accessor: 'rating', resizable: true, draggable: true, toggleable: true, sortable: true, render: ({ rating, rating_note }) => {
          if (rating_note) {
            return (
              <Tooltip
                label={<Text c={colorScheme == "dark" ? "white" : "black"}>{rating_note}</Text>}
                multiline
                maw="15rem"
                events={{ hover: true, focus: false, touch: true }}
                color={colorScheme == "dark" ? "dark" : "white"}>
                <Rating readOnly value={rating || 0} />
              </Tooltip>
            )
          } else {
            return (
              <Rating readOnly value={rating || 0} />
            )
          }
        }, footer:
          <Tooltip label={`Average Rating: ${meanBy(items?.filter((i: Item) => i.rating), "rating")}`}>
            <Rating readOnly fractions={10} value={meanBy(items?.filter((i: Item) => i.rating), "rating")} />
          </Tooltip>
      },
      {
        accessor: 'price', resizable: true, draggable: true, toggleable: true, sortable: true,
        render: ({ price }) => price ? <Text>{displayCurrency(price)}</Text> : null,
        footer:
          <Tooltip label={`Average Price: ${displayCurrency(meanBy(items, "price"))}, Median Price: ${displayCurrency(medianBy(items, 'price'))}, Total Price: ${displayCurrency(sumBy(items, "price"))}`}>
            <Text>{displayCurrency(sumBy(items, "price"))}</Text>
          </Tooltip>
      },
      {
        accessor: 'purchase_date', resizable: true, draggable: true, toggleable: true, sortable: true,
        render: ({ purchase_date, wishlist }) =>
          purchase_date ? <Text>{displayDate(purchase_date)}</Text>
            : wishlist ? <Center><Badge size="lg" color="yellow.5" radius="sm"><IconShoppingCartStar size={16} /> Wishlisted</Badge></Center>
              : null,
        footer:
          <Tooltip label={`Average Age: ${mean(items?.filter((i: Item) => i.purchase_date).map((i: Item) => i.purchase_date ? ((new Date()).getTime() - (new Date(i.purchase_date)).getTime()) / 86400000 : null)).toFixed(2)} Days, Median Age: ${median(items?.filter((i: Item) => i.purchase_date).map((i: Item) => i.purchase_date ? ((new Date()).getTime() - (new Date(i.purchase_date)).getTime()) / 86400000 : null)).toFixed(2)} Days`}>
            <Text>{mean(items?.filter((i: Item) => i.purchase_date).map((i: Item) => i.purchase_date ? ((new Date()).getTime() - (new Date(i.purchase_date)).getTime()) / 86400000 : null)).toFixed(0)} Days</Text>
          </Tooltip>
      },
      { accessor: 'user_size', resizable: true, draggable: true, toggleable: true },
      { accessor: 'user_color', resizable: true, draggable: true, toggleable: true },
      { accessor: 'manufacturer_size', resizable: true, draggable: true, toggleable: true },
      { accessor: 'manufacturer_color', resizable: true, draggable: true, toggleable: true },
    ]
  });

  return (
    <>
      {labels != undefined && labelCategories != undefined ? <LabelModal selectedItems={selected} labels={labels} labelCategories={labelCategories} opened={labelModalOpened} close={labelModalClose} reload={reload} /> : null}
      <DataTable
        // styling
        withTableBorder
        withColumnBorders
        striped
        highlightOnHover
        shadow="sm"
        borderRadius="sm"
        mih={150}
        height="77vh"
        fz={"md"}
        // scrollAreaProps={{ offsetScrollbars: true }}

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
    </>
  )
}

function AnalyticsPanel({ items, visible, hide }: { items: Item[], visible: boolean | undefined, hide: any }) {
  if (!visible) { return }

  return (
    <AppShell.Aside p="sm">
      <AppShell.Section mb="sm">
        <Group align="end" grow preventGrowOverflow={false}>
          <Title ta="center" order={2}>Analytics</Title>
          <CloseButton hiddenFrom="sm" size="lg" flex="0" onClick={hide} />
        </Group>
      </AppShell.Section>
      <AppShell.Section component={ScrollArea} offsetScrollbars>
        <Accordion variant="contained" multiple defaultValue={["spending", "count"]}>
          <Accordion.Item value="spending">
            <Accordion.Control><Text fz="xl" fw="bold">Spending</Text></Accordion.Control>
            <Accordion.Panel>
              <CumulativeSpending items={items} />
              <Space h="md" />
              <MonthlySpending items={items} />
              <Space h="md" />
              <CategorySpendingDistribution items={items} />
              <Space h="md" />
            </Accordion.Panel>
          </Accordion.Item>
          <Accordion.Item value="count">
            <Accordion.Control><Text fz="xl" fw="bold">Item Count</Text></Accordion.Control>
            <Accordion.Panel>
              <CumulativeCount items={items} />
              <Space h="md" />
              <MonthlyCount items={items} />
              <Space h="md" />
              <CategoryCountDistribution items={items} />
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </AppShell.Section>
    </AppShell.Aside>
  )
}

function FilterPanel({ items, brands, setFilters, hide }: { items: Item[], brands: Brand[], setFilters: any, hide: any }) {
  const allFilterGroups = ["general", "purchase", "specifications"]
  const [openFilterGroups, setOpenFilterGroups] = useState<string[]>(allFilterGroups)
  const [continuousFilter, setContinuousFilter] = useSessionStorage({ key: "continuous_filter", defaultValue: false })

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

  const manufacturerColors: string[] = useMemo(() => uniq(items?.map((i: Item) => i.manufacturer_color).filter((i) => i)) as string[], [items])
  const userColors: string[] = useMemo(() => uniq(items?.map((i: Item) => i.user_color).filter((i) => i)) as string[], [items])
  const manufacturerSizes: string[] = useMemo(() => uniq(items?.map((i: Item) => i.manufacturer_size).filter((i) => i)) as string[], [items])
  const userSizes: string[] = useMemo(() => uniq(items?.map((i: Item) => i.user_size).filter((i) => i)) as string[], [items])
  const brandNames = useMemo(() => uniq(brands?.map((b: Brand) => b.name)), [brands])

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
      user_size: "",
      user_color: "",
      manufacturer_size: "",
      manufacturer_color: "",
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
      user_size: { keyword: values.user_size },
      user_color: { keyword: values.user_color },
      manufacturer_size: { keyword: values.manufacturer_size },
      manufacturer_color: { keyword: values.manufacturer_color },
    }),
    // doesn't work, fallback to useEffect with dep [filterForm.values]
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
        user_size: "",
        user_color: "",
        manufacturer_size: "",
        manufacturer_color: "",
      })
      if (!sessionStorage["filters"]) { filterForm.reset() }

      let storedFilters = sessionStorage["filters"] ? JSON.parse(sessionStorage["filters"]) : {}
      let storedPurchaseDate = storedFilters && storedFilters.purchase_date ? [new Date(storedFilters.purchase_date[0]), new Date(storedFilters.purchase_date[1])] : null

      filterForm.setValues({
        name: storedFilters.name || "",
        category: storedFilters.category || categoryList.map((c) => c.value),
        brand: storedFilters.brand || "",
        description: storedFilters.description || "",
        rating: storedFilters.rating || [1, 5],
        rating_note: storedFilters.rating_note || "",
        price: storedFilters.price || [0, maxPrice as number],
        purchase_date: storedPurchaseDate || rangePurchaseDate as Date[],
        wishlist: storedFilters.wishlist || ["purchased", "wishlisted"],
        user_size: storedFilters.user_size || "",
        user_color: storedFilters.user_color || "",
        manufacturer_size: storedFilters.manufacturer_size || "",
        manufacturer_color: storedFilters.manufacturer_color || "",
      })
      setFilters(filterForm.getTransformedValues())
    }
  }, [items])

  useEffect(() => {
    if (continuousFilter) {
      applyFilters()
    }
  }, [continuousFilter, filterForm.values]) // don't include filterForm


  const storeFilters = debounce(() => sessionStorage["filters"] = JSON.stringify(filterForm.values), 500)
  function applyFilters() {
    storeFilters()
    setFilters(filterForm.getTransformedValues())
  }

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
                  variant="filled"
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
                <Autocomplete
                  variant="filled"
                  label="Brand Name"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  placeholder="DildoStore"
                  data={brandNames}
                  {...filterForm.getInputProps('brand')}
                />

                {/* Description */}
                <TextInput
                  variant="filled"
                  label="Description"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  placeholder="Search descriptions..."
                  {...filterForm.getInputProps('description')}
                />

                {/* Rating */}
                <RangeFilterInput
                  variant="filled"
                  min={1}
                  max={5}
                  label="Rating"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  marks={[{ value: 1 }, { value: 2 }, { value: 3 }, { value: 4 }, { value: 5 }]}
                  decimalScale={0}
                  {...filterForm.getInputProps('rating')} />

                {/* Rating Note */}
                <TextInput
                  variant="filled"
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
                  variant="filled"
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
                  variant="filled"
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
                {/* User Size */}
                <Autocomplete
                  variant="filled"
                  label="User Size"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  placeholder="Small"
                  data={userSizes}
                  {...filterForm.getInputProps('user_size')}
                />

                {/* User Color */}
                <Autocomplete
                  variant="filled"
                  label="User Color"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  placeholder="Silver"
                  data={userColors}
                  {...filterForm.getInputProps('user_color')}
                />

                {/* Manufacturer Size */}
                <Autocomplete
                  variant="filled"
                  label="Manufacturer Size"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  placeholder="Small"
                  data={manufacturerSizes}
                  {...filterForm.getInputProps('manufacturer_size')}
                />

                {/* Manufacturer Color */}
                <Autocomplete
                  variant="filled"
                  label="Manufacturer Color"
                  labelProps={{ fw: 600, fz: "lg", mb: "xs" }}
                  placeholder="Silver"
                  data={manufacturerColors}
                  {...filterForm.getInputProps('manufacturer_color')}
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
          <Button disabled={continuousFilter} leftSection={<IconFilter />} onClick={applyFilters}>Apply</Button>
          <Tooltip label={continuousFilter ? "Updating filters automatically" : "Updating filters on demand"}>
            <ActionIcon
              size="lg"
              color={continuousFilter ? "green" : "red"}
              variant={continuousFilter ? "filled" : "outline"}
              onClick={() => setContinuousFilter(!continuousFilter)}>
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
  variant?: InputVariant;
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

function RangeFilterInput({ min, max, variant, step, minRange, marks, autoMark, label, labelProps, description, prefix, decimalScale, value, defaultValue, onChange, onFocus, onBlur, error }: RangeFilterInputProps) {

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
          variant="filled"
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
          variant="filled"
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
  for (const [attribute, filter] of Object.entries(filters)) {
    let item_val = null
    if (attribute == "brand") {
      if (brand) {
        item_val = brand.name
      } else { item_val = "" }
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

    const omitEmpty = ["brand", "description", "user_size", "user_color", "manufacturer_size", "manufacturer_color"]
    if (item_val == undefined || item_val == null) { continue }
    if (item_val == "" && !omitEmpty.includes(attribute)) { continue }

    // Range filter
    if (Array.isArray(filter)) {
      for (const end of filter) {
        if (!end.value) { continue }

        var filter_val = end.value
        let check_val: Date | string | number | boolean | string[] = item_val

        if (attribute.includes("date") && typeof item_val != "boolean") {
          filter_val = (new Date(filter_val))
          check_val = (new Date(item_val as string | number | Date))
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
    // console.log(`${attribute}: ${pass} - value: ${item_val}`)
  }

  return pass
}

