import { Item } from "@/app/kdb-types";
import { CollapseContext } from "@/app/layout";
import { Group, Switch, SegmentedControl, Center, Button, Divider, ActionIcon, Tooltip } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { IconFilter, IconFilterOff, IconListDetails, IconLayoutGrid, IconTrash, IconTag, IconPencil, IconChartBarPopular, IconChartBarOff, IconCards, IconPencilBolt } from "@tabler/icons-react";
import { useRouter } from "next/navigation";

export function ItemActions({ view, setView, selected, collapseContext, deleteLoading, openDeleteModal, openLabelModal, openGroupModal }:
  { view: string, setView: any, selected: Item[], collapseContext: CollapseContext | null, deleteLoading: boolean, openDeleteModal: any, openLabelModal: any, openGroupModal: any }) {
  const { push } = useRouter()

  const mobile = useMediaQuery('(max-width: 600px)')

  const switchSize = mobile ? 'lg' : 'xl'
  const actionIconSize = mobile ? 'md' : undefined
  const iconSize = mobile ? 16 : undefined
  const radius = mobile ? 'sm' : 'md'

  function editItem() {
    push(`/item/edit/${selected[0]._id}`)
  }

  let actions = null
  if (mobile) {
    actions = (
      <Group gap='xs'>
        <ActionIcon.Group>
          <Tooltip label={'Edit'}  events={{hover: true, focus: false, touch: true}}>
            <ActionIcon size={actionIconSize} radius={radius} color="blue" disabled={selected.length !== 1} onClick={editItem}><IconPencil size={iconSize} /></ActionIcon>
          </Tooltip>
          <Tooltip label={'Delete'} events={{hover: true, focus: false, touch: true}}>
            <ActionIcon size={actionIconSize} radius={radius} color="red" disabled={selected.length === 0} loading={deleteLoading} onClick={openDeleteModal}><IconTrash size={iconSize} /></ActionIcon>
          </Tooltip>
        </ActionIcon.Group>
        <ActionIcon.Group>
          <Tooltip label={'Labels'} events={{hover: true, focus: false, touch: true}}>
            <ActionIcon size={actionIconSize} radius={radius} color="yellow.5" disabled={selected.length === 0} onClick={openLabelModal}><IconTag size={iconSize} /></ActionIcon>
          </Tooltip>
          <Tooltip label={'Groups'} events={{hover: true, focus: false, touch: true}}>
            <ActionIcon size={actionIconSize} radius={radius} color="green" disabled={selected.length === 0} onClick={openGroupModal}><IconCards size={iconSize} /></ActionIcon>
          </Tooltip>
        </ActionIcon.Group>
        <ActionIcon.Group>
          <Tooltip label='Bulk Edit' events={{hover: true, focus: false, touch: true}}>
            <ActionIcon size={actionIconSize} radius={radius} color="blue" disabled={true}><IconPencilBolt size={iconSize} /></ActionIcon>
          </Tooltip>
        </ActionIcon.Group>
      </Group>
    )
  } else {
    actions = (
      <>
        <Divider orientation="vertical" />
        <Button suppressHydrationWarning color="blue" disabled={selected.length !== 1} leftSection={<IconPencil />} onClick={editItem}>Edit</Button>
        <Button suppressHydrationWarning color="red" disabled={selected.length === 0} loading={deleteLoading} leftSection={<IconTrash />} onClick={openDeleteModal}>Delete</Button>
        <Divider orientation="vertical" />
        <Button suppressHydrationWarning color="yellow.5" disabled={selected.length === 0} leftSection={<IconTag />} onClick={openLabelModal}>Labels</Button>
        <Button suppressHydrationWarning color="green" disabled={selected.length === 0} leftSection={<IconCards />} onClick={openGroupModal}>Groups</Button>
        <Divider orientation="vertical" />
        <Button suppressHydrationWarning color="blue" disabled={true} leftSection={<IconPencilBolt />}>Bulk Edit</Button>
      </>
    )
  }

  return (
    <Group grow preventGrowOverflow={false}>
      <Group>
        {/* Filter Visibility Switch removed */}
        {/* View Selector - NOT IMPLEMENTED */}
        <SegmentedControl
          display="none"
          value={view}
          onChange={setView}
          color="violet"
          data={[
            { label: <Center><IconListDetails size={iconSize} /></Center>, value: "list" },
            { label: <Center><IconLayoutGrid size={iconSize} /></Center>, value: "card" },
          ]}
        />
        {actions}
        {/* Selected Items - Actions */}

      </Group>

    </Group>
  )
}