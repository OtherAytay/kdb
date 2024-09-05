import { MultiSelectProps, Stack, Group, ThemeIcon, Text } from "@mantine/core"
import { IconTag } from "@tabler/icons-react"

export function LabelCategorySelectOption(labelCategoryData: any, userSettings?: any) {
    const renderLabelCategorySelectOption: MultiSelectProps['renderOption'] = ({ option }) => {
        const data = labelCategoryData[option.value]
        let categoryDetails = null
        if (userSettings && userSettings.label_select_render == "Compact") {
            categoryDetails = (
                <Text>{data.name}</Text>
            )
        } else {
            categoryDetails = (
                <Stack gap={0}>
                    <Text fw="bold">{data.name}</Text>
                    {data.description ? <Text c="dimmed">{data.description}</Text> : null}
                </Stack>
            )
        }

        return (
            <Group wrap="nowrap">
                <ThemeIcon variant="transparent" color={data.default_color}><IconTag /></ThemeIcon>
                {categoryDetails}
            </Group>
        )
    }
    return renderLabelCategorySelectOption
}
