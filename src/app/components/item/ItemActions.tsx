import { Item } from "@/app/kdb-types";
import { CollapseContext } from "@/app/layout";
import { Group, Switch, SegmentedControl, Center, Button, Divider } from "@mantine/core";
import { IconFilter, IconFilterOff, IconListDetails, IconLayoutGrid, IconTrash, IconTag, IconPencil, IconChartBarPopular, IconChartBarOff, IconCards, IconPencilBolt } from "@tabler/icons-react";
import { useRouter } from "next/navigation";

export function ItemActions({ view, setView, selected, collapseContext, deleteLoading, openDeleteModal, openLabelModal, openGroupModal }:
  { view: string, setView: any, selected: Item[], collapseContext: CollapseContext | null, deleteLoading: boolean, openDeleteModal: any, openLabelModal: any, openGroupModal: any }) {
  const { push } = useRouter()

  function editItem() {
    push(`/item/edit/${selected[0]._id}`)
  }
  
  return (
    <Group grow preventGrowOverflow={false}>
      <Group>
        {/* Filter Visibility Switch */}
        <Switch
          checked={collapseContext?.filtersOpened}
          onChange={collapseContext?.toggleFilters}
          size="xl"
          radius="md"
          onLabel={<IconFilter />}
          offLabel={<IconFilterOff />} />
        {/* View Selector - NOT IMPLEMENTED */}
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
        {/* Selected Items - Actions */}
        <Divider orientation="vertical" />
        <Button color="blue" disabled={selected.length != 1} leftSection={<IconPencil />} onClick={editItem}>Edit</Button>
        <Button color="red" disabled={selected.length <= 0} loading={deleteLoading} leftSection={<IconTrash />} onClick={openDeleteModal}>Delete</Button>
        <Divider orientation="vertical" />
        <Button color="yellow.5" disabled={selected.length <= 0} leftSection={<IconTag />} onClick={openLabelModal}>Labels</Button>
        <Button color="green" disabled={selected.length <= 0} leftSection={<IconCards />} onClick={openGroupModal}>Groups</Button>
        <Divider orientation="vertical" />
        <Button color="blue" disabled={true} leftSection={<IconPencilBolt />}>Bulk Edit</Button>
      </Group>
      <Group flex='0'>
        {/* Analytics Visibility Switch */}
        <Switch
          checked={collapseContext?.analyticsOpened}
          onChange={collapseContext?.toggleAnalytics}
          size="xl"
          radius="md"
          onLabel={<IconChartBarPopular />}
          offLabel={<IconChartBarOff />} />
      </Group>
    </Group>
  )
}