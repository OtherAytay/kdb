import { MultiSelectProps, Stack, Group, ThemeIcon, Text } from "@mantine/core"
import { IconTag } from "@tabler/icons-react"

export function LabelSelectOption(labelData: any, userSettings?: any) {
    const renderLabelSelectOption: MultiSelectProps['renderOption'] = ({ option }) => {
        const data = labelData[option.value]
        let labelDetails = null
        if (userSettings && userSettings.label_select_render == "Compact") {
            labelDetails = (
                <Text>{data.name}</Text>
            )
        } else {
            labelDetails = (
                <Stack gap={0}>
                    <Text fw="bold">{data.name}</Text>
                    {data.description ? <Text c="dimmed">{data.description}</Text> : null}
                </Stack>
            )
        }

        return (
            <Group wrap="nowrap">
                <ThemeIcon variant="transparent" color={data.color}><IconTag /></ThemeIcon>
                {labelDetails}
            </Group>
        )
    }
    return renderLabelSelectOption
}
