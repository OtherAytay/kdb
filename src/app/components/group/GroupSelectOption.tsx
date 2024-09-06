import { Group as GroupType } from "@/app/kdb-types"
import { MultiSelectProps, Stack, Group, ThemeIcon, Text } from "@mantine/core"
import { IconTag } from "@tabler/icons-react"

export function GroupSelectOption(groupData: any, userSettings?: any) {
    const renderGroupSelectOption: MultiSelectProps['renderOption'] = ({ option }) => {
        const data: GroupType = groupData[option.value]
        let groupDetails = null
        if (userSettings && userSettings.label_select_render == "Compact") {
            groupDetails = (
                <Text>{data.name}</Text>
            )
        } else {
            groupDetails = (
                <Stack gap={0}>
                    <Text fw="bold">{data.name}</Text>
                    {data.description ? <Text c="dimmed">{data.description}</Text> : null}
                </Stack>
            )
        }

        return (
            <Group wrap="nowrap">
                <ThemeIcon variant="transparent" color={data.color}><IconTag /></ThemeIcon>
                {groupDetails}
            </Group>
        )
    }
    return renderGroupSelectOption
}
