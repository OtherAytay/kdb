import { Item } from "@/app/kdb-types";
import { CollapseContext } from "@/app/layout";
import { Group, Switch, SegmentedControl, Center, Menu, Button, ActionIcon, Tooltip } from "@mantine/core";
import { IconFilter, IconFilterOff, IconListDetails, IconLayoutGrid, IconCaretDownFilled, IconTrash, IconTag, IconPencil, IconChartBarPopular, IconChartBarOff, IconTableMinus, IconTablePlus } from "@tabler/icons-react";

export function LabelActions({expandAll, collapseAll, deleteLoading, openDeleteModal, openLabelModal }:
  {expandAll: any, collapseAll: any, deleteLoading: boolean, openDeleteModal: any, openLabelModal: any }) {
  
  return (
    <Group grow preventGrowOverflow={false}>
      <ActionIcon.Group flex="0">
            <Tooltip label="Collapse all filter groups">
              <ActionIcon size="lg" onClick={collapseAll}><IconTableMinus /></ActionIcon>
            </Tooltip>
            <Tooltip label="Expand all filter groups">
              <ActionIcon size="lg" title="Expand filter groups" onClick={expandAll}><IconTablePlus /></ActionIcon>
            </Tooltip>
          </ActionIcon.Group>
    </Group>
  )
}