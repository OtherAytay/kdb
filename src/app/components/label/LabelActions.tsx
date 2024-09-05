import { Group, Button, ActionIcon, Tooltip } from "@mantine/core";
import { IconTableMinus, IconTablePlus, IconPlus } from "@tabler/icons-react";

export function LabelActions({ expandAll, collapseAll, openCreateModal }:
  { expandAll: any, collapseAll: any, openCreateModal?: any }) {

  return (
    <Group grow preventGrowOverflow={false}>
      <Group>
        <ActionIcon.Group flex="0">
          <Tooltip label="Collapse all filter groups">
            <ActionIcon size="lg" onClick={collapseAll}><IconTableMinus /></ActionIcon>
          </Tooltip>
          <Tooltip label="Expand all filter groups">
            <ActionIcon size="lg" title="Expand filter groups" onClick={expandAll}><IconTablePlus /></ActionIcon>
          </Tooltip>
        </ActionIcon.Group>
      </Group>
      <Group flex="0">
        <Button onClick={openCreateModal} leftSection={<IconPlus />}>Create</Button>
      </Group>
    </Group>
  )
}