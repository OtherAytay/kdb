import { Item } from "@/app/kdb-types";
import { CollapseContext } from "@/app/layout";
import { Group, Switch, SegmentedControl, Center, Menu, Button } from "@mantine/core";
import { IconFilter, IconFilterOff, IconListDetails, IconLayoutGrid, IconCaretDownFilled, IconTrash, IconTag, IconPencil, IconChartBarPopular, IconChartBarOff } from "@tabler/icons-react";

export function ItemActions({ view, setView, selected, collapseContext, deleteLoading, openDeleteModal, openLabelModal }:
  { view: string, setView: any, selected: Item[], collapseContext: CollapseContext | null, deleteLoading: boolean, openDeleteModal: any, openLabelModal: any }) {
  return (
    <Group grow preventGrowOverflow={false}>
      <Group>
        {/* Filter Visibility Switch */}
        <Switch
          checked={collapseContext?.filtersOpened}
          onChange={collapseContext?.toggleFilters}
          size="lg"
          radius="sm"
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
        {/* Selected Items - Action Menu */}
        <Menu>
          <Menu.Target>
            <Button loading={deleteLoading} disabled={selected.length == 0}>Actions <IconCaretDownFilled /></Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item color="red" leftSection={<IconTrash size={16} />} onClick={openDeleteModal}>Delete</Menu.Item>

            <Menu.Divider />
            <Menu.Item color="yellow" leftSection={<IconTag />} onClick={openLabelModal}>Manage Labels</Menu.Item>

            <Menu.Divider />
            <Menu.Label>Bulk Edit</Menu.Label>
            <Menu.Item color="blue" disabled leftSection={<IconPencil size={16} />}>Edit Field</Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Group>
      <Group flex='0'>
        {/* Analytics Visibility Switch */}
        <Switch
          checked={collapseContext?.analyticsOpened}
          onChange={collapseContext?.toggleAnalytics}
          size="lg"
          radius="sm"
          onLabel={<IconChartBarPopular />}
          offLabel={<IconChartBarOff />} />
      </Group>
    </Group>
  )
}