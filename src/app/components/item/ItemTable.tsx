import { Item, Group as GroupType, Brand, Label, LabelCategory } from "@/app/kdb-types";
import { categoryDisplayName, displayCurrency, medianBy, displayDate, median } from "@/app/utilities";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { useComputedColorScheme, Group, Avatar, Anchor, Center, Text, ThemeIcon, Tooltip, Badge, Rating } from "@mantine/core";
import { IconTextCaption, IconShoppingCartStar } from "@tabler/icons-react";
import _, { meanBy, sumBy, mean } from "lodash";
import { useDataTableColumns, DataTable } from "mantine-datatable";
import { useMemo } from "react";
import { ItemLabels } from "@/app/components/label/ItemLabels";
import { LabelModal } from "@/app/components/label/LabelModal";
import { GroupModal } from "../group/GroupModal";

export function ItemTable({ items, groups, brands, labels, labelCategories, labelModalOpened, labelModalClose, groupModalOpened, groupModalClose, selected, setSelected, sort, setSort, reload }:
    { items: Item[], groups: GroupType[], brands: Brand[], labels: Label[], labelCategories: LabelCategory[], 
      labelModalOpened: boolean, labelModalClose: any, groupModalOpened: boolean, groupModalClose: any,
      selected: Item[], setSelected: any, sort: any, setSort: any, reload: any 
}) {
  const colorScheme = useComputedColorScheme()
  const sortedItems = useMemo(() => sort.direction == "asc" ? _.sortBy(items, sort.columnAccessor, 'wishlist') : _.sortBy(items, sort.columnAccessor, 'wishlist').toReversed(), [items, sort])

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
            : wishlist != undefined && wishlist ? <Center><Badge size="lg" color="yellow.5" radius="sm" leftSection={<IconShoppingCartStar size={16} />}>{wishlist} - Wishlisted</Badge></Center>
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
      {groups != undefined ? <GroupModal selectedItems={selected} groups={groups} opened={groupModalOpened} close={groupModalClose} reload={reload} /> : null}
      <DataTable
        // styling
        withTableBorder
        withColumnBorders
        striped
        highlightOnHover
        shadow="sm"
        borderRadius="sm"
        mih={150}
        height="73vh"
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