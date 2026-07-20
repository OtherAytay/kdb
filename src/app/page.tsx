'use client'
import { deserializeItems, parseLocalDate } from "@/app/utilities";
import { Accordion, ActionIcon, Affix, AppShell, Autocomplete, Badge, Button, Card, Checkbox, CloseButton, Container, Divider, Group, Indicator, InputVariant, Modal, MultiSelect, NumberInput, RangeSlider, RangeSliderValue, ScrollArea, SegmentedControl, Select, Space, Stack, Switch, Text, TextInput, Title, Tooltip, useComputedColorScheme } from "@mantine/core";
import { IconFilter, IconRefresh, IconRefreshOff, IconRestore, IconTableMinus, IconTablePlus, IconChartBarPopular, IconX, IconDeviceFloppy, IconTrash } from "@tabler/icons-react";
import _, { debounce, max, min, uniq } from 'lodash';
import React, { useContext, useEffect, useMemo, useState } from "react";
import { Brand, Item, Group as GroupType, Label, LabelCategory, FilterSet, TableType, categoryList } from "@/app/kdb-types";

import { DatePickerInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { useDebouncedState, useDisclosure, useLocalStorage, useSessionStorage } from "@mantine/hooks";
import { ConfirmDeleteModal } from "@/app/components/ConfirmDeleteModal";
import { CategoryCountDistribution, CategorySpendingDistribution, CumulativeCount, CumulativeSpending, MonthlyCount, MonthlySpending } from "@/app/components/analytics";
import { deleteItems, fetchAll, createFilterSet, editFilterSet, deleteFilterSet } from "@/app/kdb";
import { CollapseContext, PageContext } from "@/app/ClientLayout";
import { ItemActions } from "@/app/components/item/ItemActions";
import { ItemTable } from "@/app/components/item/ItemTable";
import { LabelTable } from "@/app/components/label/LabelTable";
import { LabelActions } from "./components/label/LabelActions";
import { GroupActions } from "./components/group/GroupActions";
import { GroupGrid } from "./components/group/GroupGrid";

export default function Home() {
  const colorScheme = useComputedColorScheme()

  const [table, setTable] = useState<TableType>("items");
  const [view, setView] = useState("list");

  const [sort, setSort] = useLocalStorage({
    key: 'items-sort',
    defaultValue: { columnAccessor: 'purchase_date', direction: 'asc' }
  })

  const [items, setItems] = useSessionStorage<Item[]>({ key: 'items', getInitialValueInEffect: true, deserialize: deserializeItems })
  const [groups, setGroups] = useSessionStorage<GroupType[]>({ key: 'groups', getInitialValueInEffect: true })
  const [brands, setBrands] = useSessionStorage<Brand[]>({ key: 'brands', getInitialValueInEffect: true })
  const [labels, setLabels] = useSessionStorage<Label[]>({ key: 'labels', getInitialValueInEffect: true })
  const [labelCategories, setLabelCategories] = useSessionStorage<LabelCategory[]>({ key: 'label_categories', getInitialValueInEffect: true })
  const [filterSets, setFilterSets] = useSessionStorage<FilterSet[]>({ key: 'filter_sets', getInitialValueInEffect: true })

  const groupMapping = useMemo(() => {
    if (!items || !groups) { return {}}
    let map: any = {} 
    items.forEach((item: Item) => {
      let itemGroups: string[] = []
      groups.forEach((group: GroupType) => {
        if (group.items.includes(item._id as string)) {
          itemGroups.push(group._id as string)
        }
      })
      map[item._id as string] = itemGroups
    })
    return map
  }, [items, groups])

  function reloadCache() {
    if (sessionStorage["items"] && sessionStorage["items"] !== "undefined") setItems(deserializeItems(sessionStorage["items"]))
    if (sessionStorage["groups"] && sessionStorage["groups"] !== "undefined") setGroups(JSON.parse(sessionStorage["groups"]))
    if (sessionStorage["brands"] && sessionStorage["brands"] !== "undefined") setBrands(JSON.parse(sessionStorage["brands"]))
    if (sessionStorage["labels"] && sessionStorage["labels"] !== "undefined") setLabels(JSON.parse(sessionStorage["labels"]))
    if (sessionStorage["label_categories"] && sessionStorage["label_categories"] !== "undefined") setLabelCategories(JSON.parse(sessionStorage["label_categories"]))
    if (sessionStorage["filter_sets"] && sessionStorage["filter_sets"] !== "undefined") setFilterSets(JSON.parse(sessionStorage["filter_sets"]))
  }

  useEffect(() => {
    fetchAll().then((results) => {
      // Only reload the cache if a network request actually succeeded (wasn't skipped by cache guards)
      const didFetchNewData = results.some((r: any) => r.status === 'fulfilled')
      if (didFetchNewData) {
        reloadCache()
      }
    }).catch(console.error)
  }, [setItems, setGroups, setBrands, setLabels, setLabelCategories, setFilterSets])

  const [selected, setSelected] = useState([])
  useEffect(() => setSelected([]), [table])
  const [activeFilterCount, setActiveFilterCount] = useState(0)

  const [confirmDelete, confirmDeleteHandlers] = useDisclosure(false)
  const [deleteLoading, deleteLoadingHandlers] = useDisclosure(false)
  const [labelModalOpened, labelModalHandlers] = useDisclosure(false);
  const [groupModalOpened, groupModalHandlers] = useDisclosure(false);

  const collapseContext: CollapseContext | null = useContext(PageContext)
  useEffect(() => {
    if (!collapseContext) { return }

    if (table != "items") {
      collapseContext.closeFilters()
    } else {
      localStorage["filters_open"] && JSON.parse(localStorage["filters_open"]) ? collapseContext.openFilters() : collapseContext.closeFilters()
    }
  }, [table])

  useEffect(() => {
    if (!collapseContext) { return }

    if (table != "items") {
      collapseContext.closeAnalytics()
    } else {
      localStorage["analytics_open"] && JSON.parse(localStorage["analytics_open"]) ? collapseContext.openAnalytics() : collapseContext.closeAnalytics()
    }
  }, [table])

  function deleteSelected() {
    deleteLoadingHandlers.open()
    if (table == "items") {
      deleteItems(selected).then(() => {
        setItems(deserializeItems(sessionStorage["items"]))
        confirmDeleteHandlers.close()
        deleteLoadingHandlers.close()
      })
    }
  }

  // Filter management
  const [filters, setFilters] = useDebouncedState<any>({} as any, 500)

  const filteredItems = useMemo(() => (
    items?.filter((item: Item) => {
      let brand = brands?.filter((b: Brand) => b._id == item.brand_id)[0]
      let group = groups?.filter((g: GroupType) => g.items.includes(item._id as string)).map((g) => g._id)
      return applyFilters(item, brand, groupMapping, filters)
    })
  ), [items, brands, filters])

  const labelGroups = labelCategories ? labelCategories.map((lc) => lc._id as string) : []
  const allLabelGroups = ["ungrouped", ...labelGroups]
  const [expandedGroups, setExpandedGroups] = useState<(string | null)[]>(allLabelGroups)
  function expandAll() { setExpandedGroups(allLabelGroups) }
  function collapseAll() { setExpandedGroups([]) }

  // Table dispatch
  let actionDisplay = null
  let tableDisplay = null
  switch (table) {
    case "items":
      actionDisplay = (
        <ItemActions
          view={view} setView={setView} selected={selected}
          collapseContext={collapseContext} deleteLoading={deleteLoading}
          openDeleteModal={confirmDeleteHandlers.open} openLabelModal={labelModalHandlers.open}
          openGroupModal={groupModalHandlers.open}
        />
      )
      tableDisplay = (
        <ItemTable
          items={filteredItems || []} groups={groups || []} brands={brands || []} labels={labels || []} labelCategories={labelCategories || []}
          labelModalOpened={labelModalOpened} labelModalClose={labelModalHandlers.close}
          groupModalOpened={groupModalOpened} groupModalClose={groupModalHandlers.close}
          selected={selected} setSelected={setSelected}
          sort={sort} setSort={setSort} reload={reloadCache} />
      );
      break;
    case "groups":
      actionDisplay = <GroupActions groups={groups || []} setGroups={setGroups} />
      tableDisplay = <GroupGrid groups={groups || []} setGroups={setGroups} items={items || []}/>;
      break;
    case "brands": tableDisplay = null; break;
    case "fields": tableDisplay = null; break;
    case "labels":
      actionDisplay = (
        <LabelActions
          expandAll={expandAll} collapseAll={collapseAll}
          labels={labels || []} setLabels={setLabels}
          labelCategories={labelCategories || []} setLabelCategories={setLabelCategories}
        />
      )
      tableDisplay = (
        <LabelTable
          labels={labels || []}
          labelCategories={labelCategories || []}
          expandedGroups={expandedGroups}
          setExpandedGroups={setExpandedGroups}
          setLabels={setLabels} setLabelCategories={setLabelCategories}
        />
      )
      break;
  }

  return (
    <>
      <FilterPanel items={items || []} groups={groups || []} brands={brands || []} labels={labels || []} labelCategories={labelCategories || []} filterSets={filterSets || []} setFilterSets={setFilterSets} setFilters={setFilters} visible={collapseContext?.filtersOpened} hide={collapseContext?.toggleFilters} onFilterCountChange={setActiveFilterCount} />
      <AnalyticsPanel items={filteredItems || []} visible={collapseContext?.analyticsOpened} hide={collapseContext?.toggleAnalytics} />
      <AppShell.Main mt="md">
        <Group wrap="nowrap" align="center" px="sm" w="100%">
          {!collapseContext?.filtersOpened && (
            <Tooltip label="Open Filters" position="right">
              <Indicator label={activeFilterCount} size={18} color="violet" disabled={activeFilterCount === 0} inline>
                <ActionIcon variant="subtle" size="lg" color="gray" onClick={collapseContext?.openFilters}>
                  <IconFilter />
                </ActionIcon>
              </Indicator>
            </Tooltip>
          )}
          <Container fluid flex={1} px={0} style={{ minWidth: 0 }}>
            <Stack>
              <Card p="sm" py="xs" withBorder bg={colorScheme == 'dark' ? "dark.9" : 'gray.1'}>
                {/* Table Selector */}
                <SegmentedControl
                  value={table}
                  onChange={(value) => setTable(value as TableType)}
                  color="violet"
                  mx="xl"
                  data={[
                    { label: "Items", value: "items" },
                    { label: "Groups", value: "groups" },
                    // { label: "Brands", value: "brands", disabled: true },
                    // { label: "Fields", value: "fields", disabled: true },
                    { label: "Labels", value: "labels" }
                  ]}
                />
                <Divider my="xs" />
                {actionDisplay}
              </Card>
              {tableDisplay}
            </Stack>
          </Container>
          {!collapseContext?.analyticsOpened && (
            <Tooltip label="Open Analytics" position="left">
              <ActionIcon variant="subtle" size="lg" color="gray" onClick={collapseContext?.openAnalytics}>
                <IconChartBarPopular />
              </ActionIcon>
            </Tooltip>
          )}
        </Group>
        <ConfirmDeleteModal type={table} count={selected.length} deleteHandler={deleteSelected} opened={confirmDelete} onClose={confirmDeleteHandlers.close} />
      </AppShell.Main>
    </>
  );
}

function AnalyticsPanel({ items, visible, hide }: { items: Item[], visible: boolean | undefined, hide: any }) {
  const [hasOpened, setHasOpened] = useState(visible);

  useEffect(() => {
    if (visible && !hasOpened) {
      const timer = setTimeout(() => setHasOpened(true), 150);
      return () => clearTimeout(timer);
    }
  }, [visible, hasOpened]);

  return (
    <AppShell.Aside p="sm">
      <AppShell.Section mb="sm">
        <Group align="start" justify="center" preventGrowOverflow={false} style={{ position: 'relative' }}>
          <CloseButton size="lg" onClick={hide} style={{ position: 'absolute', left: 0 }} />
          <Title ta="center" order={2}>Analytics</Title>
        </Group>
      </AppShell.Section>
      {hasOpened && (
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
      )}
    </AppShell.Aside>
  )
}

function FilterPanel({ items, groups, brands, labels, labelCategories, filterSets, setFilterSets, setFilters, visible, hide, onFilterCountChange }: { items: Item[], groups: GroupType[], brands: Brand[], labels: Label[], labelCategories: LabelCategory[], filterSets: FilterSet[], setFilterSets: any, setFilters: any, visible: boolean | undefined, hide: any, onFilterCountChange?: (count: number) => void }) {
  const allFilterGroups = ["general", "purchase", "specifications"]
  const [openFilterGroups, setOpenFilterGroups] = useState<string[]>(allFilterGroups)
  const [continuousFilter, setContinuousFilter] = useSessionStorage({ key: "continuous_filter", defaultValue: false })

  const [hasOpened, setHasOpened] = useState(visible);
  const [filterSetName, setFilterSetName] = useState("");
  
  const matchedFilterSet = useMemo(() => filterSets?.find(f => f.name === filterSetName), [filterSets, filterSetName]);

  useEffect(() => {
    if (visible && !hasOpened) {
      const timer = setTimeout(() => setHasOpened(true), 150);
      return () => clearTimeout(timer);
    }
  }, [visible, hasOpened]);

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

  // Label Data Preprocessing
  const ungroupedLabels = useMemo(() => { return labels ? { group: "Ungrouped", items: labels.filter((label) => label.category == null).map((label) => { return { label: label.name, value: (label._id as string).toString() } }) } : { group: "Ungrouped", items: [] } }, [labels])
  const groupedLabels = useMemo(() => { return labels && labelCategories ? labelCategories.map((tagGroup) => { return { group: tagGroup.name, items: labels?.filter((label) => label.category == tagGroup._id).map((label) => { return { label: label.name, value: (label._id as string).toString() } }) } }) : [] }, [labels, labelCategories])

  // Group Data Preprocessing
  const groupData = useMemo(() => { return groups ? groups.map((group) => {return {label: group.name, value: group._id as string}}) : []}, [groups])

  // Form management
  const filterForm = useForm({
    initialValues: {
      name: "",
      category: categoryList.map((c) => c.value),
      brand: "",
      labels: [],
      labels_any_all: false,
      exclude_labels: [],
      exclude_labels_any_all: false,
      groups: [],
      groups_any_all: false,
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
      labels: { options: values.labels, any_all: values.labels_any_all },
      exclude_labels: { options: values.exclude_labels, any_all: values.exclude_labels_any_all, exclude: true },
      groups: { options: values.groups, any_all: values.groups_any_all },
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

  const isFormDirty = useMemo(() => {
    if (!matchedFilterSet) return true;
    try {
      return !_.isEqual(JSON.parse(JSON.stringify(filterForm.values)), matchedFilterSet.filters);
    } catch {
      return true;
    }
  }, [filterForm.values, matchedFilterSet]);

  // Active filter count
  const activeFilterCount = useMemo(() => {
    const v = filterForm.values;
    let count = 0;
    if (v.name) count++;
    if (v.brand) count++;
    if (v.description) count++;
    if (v.rating_note) count++;
    if ((v.labels as string[]).length > 0) count++;
    if ((v.exclude_labels as string[]).length > 0) count++;
    if ((v.groups as string[]).length > 0) count++;
    if (v.category.length < categoryList.length) count++;
    if (!(v.wishlist as string[]).includes('purchased') || !(v.wishlist as string[]).includes('wishlisted')) count++;
    if (v.rating[0] > 1 || v.rating[1] < 5) count++;
    if (maxPrice && (v.price[0] > 0 || v.price[1] < maxPrice)) count++;
    if (v.user_size || v.user_color || v.manufacturer_size || v.manufacturer_color) count++;
    return count;
  }, [filterForm.values, maxPrice])

  useEffect(() => {
    if (onFilterCountChange) onFilterCountChange(activeFilterCount)
  }, [activeFilterCount])

  const loadFiltersIntoForm = (filtersObj: any) => {
    if (!filtersObj) {
      filterForm.reset();
      return;
    }
    let storedPurchaseDate = filtersObj.purchase_date ? [parseLocalDate(filtersObj.purchase_date[0]) as Date, parseLocalDate(filtersObj.purchase_date[1]) as Date] : null
    
    filterForm.setValues({
      name: filtersObj.name || "",
      category: filtersObj.category || categoryList.map((c) => c.value),
      brand: filtersObj.brand || "",
      labels: filtersObj.labels || [],
      labels_any_all: filtersObj.labels_any_all,
      exclude_labels: filtersObj.exclude_labels || [],
      exclude_labels_any_all: filtersObj.exclude_labels_any_all,
      groups: filtersObj.groups || [],
      groups_any_all: filtersObj.groups_any_all,
      description: filtersObj.description || "",
      rating: filtersObj.rating || [1, 5],
      rating_note: filtersObj.rating_note || "",
      price: filtersObj.price || [0, maxPrice as number],
      purchase_date: storedPurchaseDate || rangePurchaseDate as Date[],
      wishlist: filtersObj.wishlist || ["purchased", "wishlisted"],
      user_size: filtersObj.user_size || "",
      user_color: filtersObj.user_color || "",
      manufacturer_size: filtersObj.manufacturer_size || "",
      manufacturer_color: filtersObj.manufacturer_color || "",
    })
  }

  useEffect(() => {
    if (maxPrice && rangePurchaseDate) {
      filterForm.setInitialValues({
        name: "",
        category: categoryList.map((c) => c.value),
        brand: "",
        labels: [],
        labels_any_all: false,
        exclude_labels: [],
        exclude_labels_any_all: false,
        groups: [],
        groups_any_all: false,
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

      let storedFilters;
      if (sessionStorage["filters"]) {
        storedFilters = JSON.parse(sessionStorage["filters"]);
        if (sessionStorage["filter_set_name"]) {
            setFilterSetName(sessionStorage["filter_set_name"]);
        }
      } else {
        const defaultFilterSet = filterSets?.find(f => f.is_default);
        if (defaultFilterSet) {
           storedFilters = defaultFilterSet.filters;
           setFilterSetName(defaultFilterSet.name);
           sessionStorage["filters"] = JSON.stringify(storedFilters);
           sessionStorage["filter_set_name"] = defaultFilterSet.name;
        } else {
           storedFilters = {};
        }
      }

      loadFiltersIntoForm(storedFilters);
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
        <Group justify="space-between" align="center" wrap="nowrap">
          <Group gap="xs" align="center">
            <Title order={2}>Filters</Title>
            {activeFilterCount > 0 && (
              <Badge color="violet" variant="filled" circle size="lg">{activeFilterCount}</Badge>
            )}
          </Group>
          <Group gap={4} wrap="nowrap">
            <ActionIcon.Group>
              <Tooltip label="Collapse all filter groups">
                <ActionIcon size="sm" variant="subtle" color="gray" onClick={() => setOpenFilterGroups([])}><IconTableMinus size={14} /></ActionIcon>
              </Tooltip>
              <Tooltip label="Expand all filter groups">
                <ActionIcon size="sm" variant="subtle" color="gray" onClick={() => setOpenFilterGroups(allFilterGroups)}><IconTablePlus size={14} /></ActionIcon>
              </Tooltip>
            </ActionIcon.Group>
            <CloseButton size="lg" onClick={hide} />
          </Group>
        </Group>
      </AppShell.Section>
      <Divider mb="sm" />
      {hasOpened && (
      <>
        {/* SAVED FILTERS SECTION */}
        <AppShell.Section mb="sm">
          <Group align="flex-end" gap="xs">
            <Autocomplete 
              placeholder="Load or create a filter set"
              data={filterSets?.map(f => f.name) || []}
              value={filterSetName}
              onChange={(val) => {
                setFilterSetName(val);
                sessionStorage["filter_set_name"] = val;
                const set = filterSets?.find(f => f.name === val);
                if (set) {
                  sessionStorage["filters"] = JSON.stringify(set.filters);
                  loadFiltersIntoForm(set.filters);
                  setFilters(filterForm.getTransformedValues());
                } else if (val === "") {
                  filterForm.reset();
                  sessionStorage["filters"] = JSON.stringify(filterForm.values);
                  setFilters(filterForm.getTransformedValues());
                }
              }}
              style={{flex: 1}}
              clearable
            />
            <Tooltip label={!filterSetName ? "Enter a name to save" : isFormDirty ? "Save changes" : "No changes to save"}>
              <ActionIcon 
                size="lg" 
                variant="default" 
                disabled={!filterSetName || !isFormDirty}
                onClick={async () => {
                  if (filterSetName.trim() === "") return;
                  if (matchedFilterSet) {
                    await editFilterSet({ ...matchedFilterSet, filters: filterForm.values });
                  } else {
                    await createFilterSet({ name: filterSetName.trim(), filters: filterForm.values, is_default: false });
                  }
                  setFilterSets(JSON.parse(sessionStorage["filter_sets"]));
                }}
              >
                <IconDeviceFloppy />
              </ActionIcon>
            </Tooltip>
          </Group>
          {matchedFilterSet && (
            <Group justify="space-between" mt="xs">
              <Switch 
                label="Set as default" 
                size="xs"
                checked={matchedFilterSet.is_default || false}
                onChange={async (e) => {
                  const checked = e.currentTarget.checked;
                  await editFilterSet({ ...matchedFilterSet, is_default: checked });
                  setFilterSets(JSON.parse(sessionStorage["filter_sets"]));
                }}
              />
              <ActionIcon variant="subtle" color="red" size="sm" onClick={async () => {
                  await deleteFilterSet(matchedFilterSet);
                  setFilterSets(JSON.parse(sessionStorage["filter_sets"]));
                  setFilterSetName("");
                  sessionStorage["filter_set_name"] = "";
                  filterForm.reset();
                  sessionStorage["filters"] = JSON.stringify(filterForm.values);
                  setFilters(filterForm.getTransformedValues());
              }}>
                <IconTrash size={14} />
              </ActionIcon>
            </Group>
          )}
        </AppShell.Section>
        <Divider mb="sm" />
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
                  labelProps={{ fw: 600, fz: "md", mb: "xs" }}
                  placeholder="Dildinator 3000"
                  {...filterForm.getInputProps('name')}
                />

                {/* Category */}
                <Stack gap={0}>
                  <Text fw={600} fz="md" mb="xs">Category</Text>
                  <Stack gap="xs">
                    <Checkbox
                      size="sm"
                      label="All categories"
                      checked={filterForm.values.category.length === categoryList.length}
                      indeterminate={filterForm.values.category.length > 0 && filterForm.values.category.length < categoryList.length}
                      onChange={() =>
                        filterForm.setFieldValue('category',
                          filterForm.values.category.length === categoryList.length
                            ? []
                            : categoryList.map((c) => c.value)
                        )
                      }
                    />
                    <Divider />
                    <Checkbox.Group {...filterForm.getInputProps('category')}>
                      <Stack gap="xs">
                        {categoryList.map((category) => (
                          <Checkbox size="sm" key={category.value} label={category.label} value={category.value} />
                        ))}
                      </Stack>
                    </Checkbox.Group>
                  </Stack>
                </Stack>

                {/* Brand Name */}
                <Autocomplete
                  variant="filled"
                  label="Brand Name"
                  labelProps={{ fw: 600, fz: "md", mb: "xs" }}
                  placeholder="DildoStore"
                  data={brandNames}
                  {...filterForm.getInputProps('brand')}
                />
                {/* Labels */}
                <Stack gap={4}>
                  <MultiSelect
                    variant="filled"
                    label="Labels"
                    labelProps={{ fw: 600, fz: "md", mb: "xs" }}
                    placeholder="Lingerie"
                    searchable data={[ungroupedLabels, ...groupedLabels]}
                    comboboxProps={{ transitionProps: { transition: 'scale-y', duration: 200 } }}
                    {...filterForm.getInputProps('labels')}
                  />
                  {(filterForm.values.labels as string[]).length >= 2 && (
                    <Group gap="xs" align="center">
                      <Text size="xs" c="dimmed">Match:</Text>
                      <SegmentedControl
                        size="xs"
                        data={[{ label: 'Any', value: 'false' }, { label: 'All', value: 'true' }]}
                        value={filterForm.values.labels_any_all ? 'true' : 'false'}
                        onChange={(v) => filterForm.setFieldValue('labels_any_all', v === 'true')}
                      />
                    </Group>
                  )}
                </Stack>
                {/* Exclude Labels */}
                <Stack gap={4}>
                  <MultiSelect
                    variant="filled"
                    label="Exclude Labels"
                    labelProps={{ fw: 600, fz: "md", mb: "xs" }}
                    placeholder="Exclude Lingerie"
                    searchable data={[ungroupedLabels, ...groupedLabels]}
                    comboboxProps={{ transitionProps: { transition: 'scale-y', duration: 200 } }}
                    {...filterForm.getInputProps('exclude_labels')}
                  />
                  {(filterForm.values.exclude_labels as string[]).length >= 2 && (
                    <Group gap="xs" align="center">
                      <Text size="xs" c="dimmed">Match:</Text>
                      <SegmentedControl
                        size="xs"
                        data={[{ label: 'Any', value: 'false' }, { label: 'All', value: 'true' }]}
                        value={filterForm.values.exclude_labels_any_all ? 'true' : 'false'}
                        onChange={(v) => filterForm.setFieldValue('exclude_labels_any_all', v === 'true')}
                      />
                    </Group>
                  )}
                </Stack>
                {/* Groups */}
                <Stack gap={4}>
                  <MultiSelect
                    variant="filled"
                    label="Groups"
                    labelProps={{ fw: 600, fz: "md", mb: "xs" }}
                    placeholder="Favorite Outfit"
                    searchable data={groupData}
                    comboboxProps={{ transitionProps: { transition: 'scale-y', duration: 200 } }}
                    {...filterForm.getInputProps('groups')}
                  />
                  {(filterForm.values.groups as string[]).length >= 2 && (
                    <Group gap="xs" align="center">
                      <Text size="xs" c="dimmed">Match:</Text>
                      <SegmentedControl
                        size="xs"
                        data={[{ label: 'Any', value: 'false' }, { label: 'All', value: 'true' }]}
                        value={filterForm.values.groups_any_all ? 'true' : 'false'}
                        onChange={(v) => filterForm.setFieldValue('groups_any_all', v === 'true')}
                      />
                    </Group>
                  )}
                </Stack>
                {/* Description */}
                <TextInput
                  variant="filled"
                  label="Description"
                  labelProps={{ fw: 600, fz: "md", mb: "xs" }}
                  placeholder="Search descriptions..."
                  {...filterForm.getInputProps('description')}
                />

                {/* Rating */}
                <RangeFilterInput
                  variant="filled"
                  min={1}
                  max={5}
                  label="Rating"
                  labelProps={{ fw: 600, fz: "md", mb: "xs" }}
                  marks={[{ value: 1 }, { value: 2 }, { value: 3 }, { value: 4 }, { value: 5 }]}
                  decimalScale={0}
                  isDirty={filterForm.values.rating[0] > 1 || filterForm.values.rating[1] < 5}
                  onReset={() => filterForm.setFieldValue('rating', [1, 5])}
                  {...filterForm.getInputProps('rating')} />

                {/* Rating Note */}
                <TextInput
                  variant="filled"
                  label="Rating Note"
                  labelProps={{ fw: 600, fz: "md", mb: "xs" }}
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
                  labelProps={{ fw: 600, fz: "md", mb: "xs" }}
                  autoMark={5}
                  prefix="$"
                  decimalScale={2}
                  isDirty={filterForm.values.price[0] > 0 || filterForm.values.price[1] < (maxPrice || 100)}
                  onReset={() => filterForm.setFieldValue('price', [0, maxPrice || 100])}
                  {...filterForm.getInputProps('price')}
                />

                {/* Purchase Date */}
                <DatePickerInput
                  variant="filled"
                  type="range"
                  clearable
                  label="Purchase Date"
                  labelProps={{ fw: 600, fz: "md", mb: "xs" }}
                  {...filterForm.getInputProps('purchase_date')}
                />

                {/* Wishlist */}
                <Stack gap={0}>
                  <Text fw={600} fz="md" mb="xs">Wishlist</Text>
                  <Stack gap="xs">
                    <Checkbox
                      size="sm"
                      label="All"
                      checked={(filterForm.values.wishlist as string[]).length === 2}
                      indeterminate={(filterForm.values.wishlist as string[]).length === 1}
                      onChange={() =>
                        filterForm.setFieldValue('wishlist',
                          (filterForm.values.wishlist as string[]).length === 2 ? [] : ['purchased', 'wishlisted']
                        )
                      }
                    />
                    <Divider />
                    <Checkbox.Group {...filterForm.getInputProps('wishlist')}>
                      <Stack gap="xs">
                        <Checkbox size="sm" label="Purchased" value="purchased" />
                        <Checkbox size="sm" label="Wishlisted" value="wishlisted" />
                      </Stack>
                    </Checkbox.Group>
                  </Stack>
                </Stack>
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>
          <Accordion.Item value="specifications">
            <Accordion.Control><Text fz="xl" fw="bold">Specifications</Text></Accordion.Control>
            <Accordion.Panel>
              <Stack>
                <Text size="xs" fw={600} tt="uppercase" c="dimmed">Your Specs</Text>
                {/* User Size */}
                <Autocomplete
                  variant="filled"
                  label="User Size"
                  labelProps={{ fw: 600, fz: "md", mb: "xs" }}
                  placeholder="Small"
                  data={userSizes}
                  {...filterForm.getInputProps('user_size')}
                />

                {/* User Color */}
                <Autocomplete
                  variant="filled"
                  label="User Color"
                  labelProps={{ fw: 600, fz: "md", mb: "xs" }}
                  placeholder="Silver"
                  data={userColors}
                  {...filterForm.getInputProps('user_color')}
                />

                <Text size="xs" fw={600} tt="uppercase" c="dimmed" mt="xs">Manufacturer Specs</Text>
                {/* Manufacturer Size */}
                <Autocomplete
                  variant="filled"
                  label="Manufacturer Size"
                  labelProps={{ fw: 600, fz: "md", mb: "xs" }}
                  placeholder="Small"
                  data={manufacturerSizes}
                  {...filterForm.getInputProps('manufacturer_size')}
                />

                {/* Manufacturer Color */}
                <Autocomplete
                  variant="filled"
                  label="Manufacturer Color"
                  labelProps={{ fw: 600, fz: "md", mb: "xs" }}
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
        <Stack gap="xs">
          <Group gap="xs" align="center" justify="space-between">
            <Switch
              label="Auto-apply"
              size="sm"
              checked={continuousFilter}
              onChange={(e) => setContinuousFilter(e.currentTarget.checked)}
            />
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
          <Button disabled={continuousFilter} fullWidth leftSection={<IconFilter />} onClick={applyFilters}>Apply</Button>
        </Stack>
      </AppShell.Section>
      </>
      )}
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
  isDirty?: boolean;
  onReset?: () => void;

  // Input Props
  value?: [number, number];
  defaultValue?: [number, number];
  onChange?: (value: RangeSliderValue) => void;
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
}

function RangeFilterInput({ min, max, variant, step, minRange, marks, autoMark, label, labelProps, description, prefix, decimalScale, isDirty, onReset, value, defaultValue, onChange, onFocus, onBlur, error }: RangeFilterInputProps) {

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
      <Group justify="space-between" align="center" mb={0}>
        <Text {...labelProps}>{label}</Text>
        {isDirty && onReset && (
          <Tooltip label="Reset to default" position="top">
            <ActionIcon size="xs" variant="subtle" color="gray" onClick={onReset}>
              <IconX size={12} />
            </ActionIcon>
          </Tooltip>
        )}
      </Group>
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
type MemberAttribute = "category" | "labels" | "groups" | "exclude_labels" | "wishlist" | ""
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
  any_all?: boolean
  exclude?: boolean
}

function applyFilters(item: Item, brand: Brand | undefined, groupMapping: any, filters: FilterSet) {
  var pass = true
  for (const [attribute, filter] of Object.entries(filters)) {
    let item_val = null
    if (attribute == "brand") {
      if (brand) {
        item_val = brand.name
      } else { item_val = "" }
    } else if (attribute == "exclude_labels") {
      item_val = item.labels || []
    } else if (attribute == "wishlist") {
      if (item.wishlist) {
        item_val = "wishlisted"
      } else if (item.purchase_date) {
        item_val = "purchased"
      } else {
        item_val = ""
      }
    } else if (attribute == "groups") {
      item_val = groupMapping ? groupMapping[item._id as string] : []
    } else {
      item_val = item[attribute as keyof Item]
    }

    const omitEmpty = ["brand", "description", "user_size", "user_color", "manufacturer_size", "manufacturer_color", "labels", "groups"]
    if (item_val == undefined || item_val == null) { continue }
    if (item_val == "" && !omitEmpty.includes(attribute)) { continue }
    if (typeof item_val == "object" && (item_val as string[]).length == 0 && !omitEmpty.includes(attribute)) { continue }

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
      if (!filter.options || filter.options.length <= 0) {
        continue
      } else {
        if (typeof item_val == "object") { // array
          let item_val_list = item_val as string[]
          if (filter.exclude) {
            if (filter["any_all"]) { // all
              pass &&= _.difference(filter.options, item_val_list).length > 0
            } else { // any
              pass &&= _.intersection(item_val_list, filter.options).length == 0
            }
          } else {
            pass &&= item_val_list.length > 0
            if (filter["any_all"]) { // all
              pass &&= _.difference(filter.options, item_val_list).length == 0
            } else { // any
              pass &&= _.intersection(item_val_list, filter.options).length > 0
            }
          }
        } else { // string
          if (filter.exclude) {
            pass = pass && !filter.options.includes(item_val as string | number)
          } else {
            pass = pass && filter.options.includes(item_val as string | number)
          }
        }
      }
    }
    // console.log(`${attribute}: ${pass} - value: ${item_val}`)
  }

  return pass
}

