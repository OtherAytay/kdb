import { deleteLabel, deleteLabelCategory, editLabel, editLabelCategory } from "@/app/kdb";
import { Label, LabelCategory } from "@/app/kdb-types";
import { Center, Group, ActionIcon, MantineColor, Tooltip, ColorSwatch, useComputedColorScheme, Button, ColorInput, Divider, Modal, Radio, Select, Textarea, TextInput, Text } from "@mantine/core";
import { useForm, UseFormReturnType } from "@mantine/form";
import { useDisclosure } from "@mantine/hooks";
import { IconPencil, IconTrash, IconTag } from "@tabler/icons-react";
import { DataTable } from "mantine-datatable";
import { useEffect, useState } from "react";


type TableLabelGroup = LabelCategory | LabelUngroup
type LabelUngroup = {
  _id?: string | null;
  name: string;
  description: string;
  default_color: null;
}

export function LabelTable({ labels, setLabels, labelCategories, setLabelCategories, expandedGroups, setExpandedGroups }: { labels: Label[], setLabels: any, labelCategories: LabelCategory[], setLabelCategories: any, expandedGroups: (string | null)[], setExpandedGroups: any }) {
  const colorScheme = useComputedColorScheme()
  const [editTargetLabel, setEditLabel] = useState<Label | LabelCategory>()
  const [editModalOpened, editModalHandlers] = useDisclosure(false)
  const [deleteTargetLabel, setDeleteLabel] = useState<Label | LabelCategory>()
  const [deleteModalOpened, deleteModalHandlers] = useDisclosure(false)

  function editLabel(event: React.MouseEvent, label: Label | LabelCategory) {
    event.stopPropagation()
    setEditLabel(label)
    editModalHandlers.open()
  }

  function deleteLabel(event: React.MouseEvent, label: Label | LabelCategory) {
    event.stopPropagation()
    setDeleteLabel(label)
    deleteModalHandlers.open()
  }

  const ungroupedLabelGroup: LabelUngroup = {
    _id: "ungrouped",
    name: "Ungrouped",
    description: "Labels not assigned to a category",
    default_color: null,
  }

  let groups: TableLabelGroup[] = labels.filter((l) => l.category == null).length > 0 ? [ungroupedLabelGroup, ...labelCategories] : labelCategories

  return (
    <>
      <EditModal
        label={editTargetLabel} labelCategories={labelCategories}
        opened={editModalOpened} close={editModalHandlers.close}
        setLabels={setLabels} setLabelCategories={setLabelCategories}
      />
      <DeleteModal
        label={deleteTargetLabel}
        opened={deleteModalOpened} close={deleteModalHandlers.close}
        setLabels={setLabels} setLabelCategories={setLabelCategories}
      />
      <DataTable
        withTableBorder
        //withColumnBorders
        highlightOnHover
        borderRadius="md"
        shadow="sm"
        miw={750}
        minHeight={150}
        height="73vh"
        noRecordsText="No labels or label categories. Add some with the create button above!"
        loaderType="bars"
        loaderSize="xl"
        scrollAreaProps={{ offsetScrollbars: true }}
        idAccessor="_id"

        defaultColumnProps={{
          titleStyle: { fontWeight: 700, textAlign: "center", fontSize: "1.1rem" }
        }}

        records={groups}
        columns={[
          { accessor: 'name', width: '30%' },
          { accessor: 'description', width: '40%' },
          { accessor: 'default_color', title: "Color", width: '15%', render: ({ default_color }) => default_color ? <LabelColor color={default_color} /> : null },
          {
            accessor: 'actions', width: '15%', render: (labelCategory) => {
              if (labelCategory._id == null || labelCategory._id === "ungrouped") { return null } else {
                return (
                  <Center>
                    <Group gap="0">
                      <ActionIcon variant="subtle" color="blue" onClick={(e) => editLabel(e, labelCategory as LabelCategory)}><IconPencil /></ActionIcon>
                      <ActionIcon variant="subtle" color="red" onClick={(e) => deleteLabel(e, labelCategory as LabelCategory)}><IconTrash /></ActionIcon>
                    </Group>
                  </Center>
                )
              }
            }
          }
        ]}

        rowExpansion={{
          allowMultiple: true,
          expanded: { recordIds: expandedGroups, onRecordIdsChange: setExpandedGroups },
          content: ({ record }) => (
            <DataTable
              noHeader
              //withColumnBorders
              withRowBorders={false}
              rowBorderColor="#00000000" // set borders transparent
              backgroundColor={colorScheme == 'dark' ? "dark.9" : 'gray.1'}
              minHeight={42}
              noRecordsText="No labels in this category. Add some with the create button above!"
              noRecordsIcon={<></>}

              // rowExpansion={{
              //   allowMultiple: true,
              //   content: ({ record }) => record.exemplar ? <Exemplar track={exemplars[record._id as string]} tag={record} tags={tags} tagGroups={tagGroups} setTags={setTags} /> : <Center><Text c="dimmed">No exemplar assigned for this tag!</Text></Center>
              // }}

              idAccessor="_id"
              records={labels.filter((label) => label.category == record._id || (record._id === 'ungrouped' && !label.category))}
              columns={[
                { accessor: '_id', width: '5%', render: ({ color }) => <Center><IconTag color={color ? color : record.default_color as MantineColor} /></Center> },
                { accessor: 'name', width: '25%' },
                { accessor: 'description', width: '30%' },
                {
                  accessor: 'exemplar', width: '10%',
                  // render: ({ _id, exemplar }) => {
                  //   if (exemplar) {
                  //     return <Center><Avatar src={exemplars[_id as string]?.image_url} /></Center>
                  //   } else {
                  //     return <Center><ThemeIcon color="red"><IconMusicOff /></ThemeIcon></Center>
                  //   }
                  // }
                },
                { accessor: 'color', width: '15%', render: ({ color }) => color ? <LabelColor color={color} /> : <Center>Default</Center> },
                {
                  accessor: 'actions', width: '15%', render: (label) => (
                    <Center >
                      <Group gap="0">
                        <ActionIcon variant="subtle" color="blue" onClick={(e) => editLabel(e, label)}><IconPencil /></ActionIcon>
                        <ActionIcon variant="subtle" color="red" onClick={(e) => deleteLabel(e, label)}><IconTrash /></ActionIcon>
                      </Group>
                    </Center>
                  )
                }
              ]}
            />
          )
        }}
      />
    </>
  )
}

function LabelColor({ color }: { color: MantineColor }) {
  return (
    <Center>
      <Tooltip label={color} position="right">
        <ColorSwatch color={color} />
      </Tooltip>
    </Center>
  )
}

function EditModal({ label, labelCategories, opened, close, setLabels, setLabelCategories }: { label: Label | LabelCategory | undefined, labelCategories: LabelCategory[], opened: boolean, close: any, setLabels: any, setLabelCategories: any }) {
  /* --- LabelCategory Editing Form */
  const [editingLabelCategory, labelCategoryEditHandlers] = useDisclosure();
  const labelCategoryForm = useForm({
    validateInputOnBlur: true,
    initialValues: {
      name: "",
      description: "",
      default_color: "",
    },
    validate: {
      name: (value) => value.length >= 1 ? null : "Name must not be empty",
      default_color: (value) => /#[A-Fa-f0-9]/.test(value) ? null : "Invalid color"
    }
  })

  function submitLabelCategory() {
    labelCategoryEditHandlers.open()
    if (label) {
      var edited: LabelCategory = {
        _id: label?._id,
        owner_id: label?.owner_id,
        name: labelCategoryForm.values.name,
        description: labelCategoryForm.values.description,
        default_color: labelCategoryForm.values.default_color,
      }

      editLabelCategory(edited).then(() => {
        labelCategoryEditHandlers.close()
        if (sessionStorage["label_categories"]) {
          setLabelCategories
            (JSON.parse(sessionStorage["label_categories"]))
        }
        labelCategoryForm.reset()
        close()
      }).catch(e => {
        labelCategoryEditHandlers.close()
        labelCategoryForm.setFieldError('name', e.message);
      })
    }
  }

  /* --- Label Edit Form */
  const [editingLabel, labelEditHandlers] = useDisclosure();
  const labelForm = useForm({
    validateInputOnBlur: true,
    initialValues: {
      name: "",
      description: "",
      color: "",
      category: "",
    },
    validate: {
      name: (value) => value.length >= 1 ? null : "Name must not be empty",
      color: (value, values) => /#[A-Fa-f0-9]/.test(value as string) || values.category ? null : "Invalid color"
    }
  })

  function submitLabel() {
    labelEditHandlers.open()
    if (label) {
      var edited: Label = {
        _id: label._id,
        owner_id: label.owner_id,
        name: labelForm.values.name,
        description: labelForm.values.description,
        color: labelForm.values.color,
        category: labelForm.values.category ? labelForm.values.category : undefined,
      }
      editLabel(edited).then(() => {
        labelEditHandlers.close()
        if (sessionStorage["labels"]) {
          setLabels(JSON.parse(sessionStorage["labels"]))
        }
        labelForm.reset()
        close()
      }).catch(e => {
        labelEditHandlers.close()
        labelForm.setFieldError('name', e.message);
      })
    }
  }

  var formDisplay: any = null
  var form: UseFormReturnType<any, any> | null = null
  if (label) {
    if ('default_color' in label) {
      form = labelCategoryForm
      form.setInitialValues(label)

      formDisplay = (
        <form onSubmit={labelCategoryForm.onSubmit(submitLabelCategory)}>
          <TextInput label="Name" {...labelCategoryForm.getInputProps('name')} />
          <Textarea label="Description" {...labelCategoryForm.getInputProps('description')} />
          <ColorInput label="Default Color" {...labelCategoryForm.getInputProps('default_color')} withEyeDropper={false} />
          <Center>
            <Button variant="filled" w="50%" mt="sm" loading={editingLabelCategory} type="submit">Edit Label Category</Button>
          </Center>
        </form>
      )
    } else {
      form = labelForm
      form.setInitialValues(label)

      formDisplay = (
        <form onSubmit={labelForm.onSubmit(submitLabel)}>
          <TextInput label="Name" {...labelForm.getInputProps('name')} />
          <Textarea label="Description" {...labelForm.getInputProps('description')} />
          <ColorInput label="Color" {...labelForm.getInputProps('color')} withEyeDropper={false} />
          <Select label="Tag Group" searchable clearable data={labelCategories?.map((tg) => { return { label: tg.name, value: (tg._id as string).toString() } })} disabled={labelCategories ? labelCategories.length <= 0 : true} comboboxProps={{ transitionProps: { transition: 'scale-y', duration: 200 } }} {...labelForm.getInputProps('category')} />
          <Center>
            <Button variant="filled" w="50%" mt="sm" loading={editingLabel} type="submit">Edit Label</Button>
          </Center>
        </form>
      )
    }
  }

  useEffect(() => {
    form?.reset()
  }, [label])

  function handleClose() {
    form?.reset()
    close()
  }

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={`Edit ${label && "default_color" in label ? "Label Catgory" : "Label"}`}
      transitionProps={{ transition: 'pop' }}>
      {formDisplay}
    </Modal>
  )
}

function DeleteModal({ label, opened, close, setLabels, setLabelCategories }: { label: Label | LabelCategory | undefined, opened: boolean, close: any, setLabels: any, setLabelCategories: any }) {
  const [cascadeOption, setCascadeOption] = useState("")
  const [error, setError] = useState("")

  function handleClose() {
    setCascadeOption("")
    setError("")
    close()
  }

  if (label) {
    if ("default_color" in label) {
      let confirmDelete = function () {
        if (cascadeOption) {
          deleteLabelCategory(label as LabelCategory, cascadeOption).then(() => {
            if (sessionStorage["labels"] && sessionStorage["label_categories"]) {
              setLabels(JSON.parse(sessionStorage["labels"]))
              setLabelCategories(JSON.parse(sessionStorage["label_categories"]))
            }
            handleClose()
          })
        } else {
          setError("Please choose an option")
        }
      }

      return (
        <Modal title={`Confirm Delete`} opened={opened} onClose={handleClose}>
          <Text mb="sm">
            Please confirm that you want to delete the label category: <br />
            <strong>{label.name}</strong>
          </Text>
          <Radio.Group
            label="Grouped Label Handling"
            value={cascadeOption}
            onChange={setCascadeOption}
            withAsterisk
            error={error}
            mb="md"
          >
            <Radio value="ungroup" label="Ungroup labels in this category" mb="xs" />
            <Radio value="delete" label="Delete labels in this category" />
          </Radio.Group>
          <Text>
            This action cannot be undone
          </Text>
          <Divider my="xs" />
          <Center>
            <Button color="red" onClick={confirmDelete}>Delete Label Category</Button>
          </Center>
        </Modal>
      )
    } else {
      let confirmDelete = function () {
        deleteLabel(label as Label).then(() => {
          if (sessionStorage["labels"]) {
            setLabels(JSON.parse(sessionStorage["labels"]))
          }
          close()
        })
      }

      return (
        <Modal title={`Confirm Delete`} opened={opened} onClose={handleClose}>
          <Text>
            Please confirm that you want to delete the label: <br />
            <strong>{label.name}</strong>
            <br /><br />
            This action cannot be undone
          </Text>
          <Divider my="xs" />
          <Center>
            <Button color="red" onClick={confirmDelete}>Delete Label</Button>
          </Center>
        </Modal>
      )
    }
  }
}