import { Label, LabelCategory } from "@/app/kdb-types";
import { Group, Button, ActionIcon, Tooltip, Modal } from "@mantine/core";
import { IconTableMinus, IconTablePlus, IconPlus } from "@tabler/icons-react";
import { CreateLabelTabs } from "./CreateLabelTabs";
import { useDisclosure } from "@mantine/hooks";

export function LabelActions({ expandAll, collapseAll, labels, setLabels, labelCategories, setLabelCategories }:
  { expandAll: any, collapseAll: any, labels: Label[], setLabels: any, labelCategories: LabelCategory[], setLabelCategories: any }) {
    const [createModalOpened, createModalHandlers] = useDisclosure(false)

  return (
    <>
      <CreateModal
        labels={labels} setLabels={setLabels}
        LabelCategories={labelCategories} setLabelCategories={setLabelCategories}
        opened={createModalOpened} close={createModalHandlers.close}
      />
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
          <Button onClick={createModalHandlers.open} leftSection={<IconPlus />}>Create</Button>
        </Group>
      </Group>
    </>
  )
}

function CreateModal({ labels, setLabels, LabelCategories, setLabelCategories, opened, close }:
  { labels: Label[], setLabels: any, LabelCategories: LabelCategory[], setLabelCategories: any, opened: boolean, close: any }) {
  let tagData: any = {}
  labels.forEach((tag) => {
    const { name, ...rest } = tag
    tagData[name] = rest
  })

  function reload() {
    if (sessionStorage["labels"]) {
      setLabels(JSON.parse(sessionStorage["labels"]))
    }

    if (sessionStorage["label_categories"]) {
      setLabelCategories(JSON.parse(sessionStorage["label_categories"]))
    }
  }

  return (
    <Modal opened={opened} onClose={close} title="Create Tag / Tag Group" transitionProps={{ transition: 'pop' }}>
      <CreateLabelTabs labelCategories={LabelCategories} userSettings={null} reload={reload} />
    </Modal>
  )
}