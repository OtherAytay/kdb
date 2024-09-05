import { Text, Flex, Center, ThemeIcon, Badge, Divider, HoverCard } from "@mantine/core";
import { IconTagOff } from "@tabler/icons-react";
import { Label, LabelCategory } from "@/app/kdb-types";

export function ItemLabels({ assignedLabels, labels, labelCategories }: { assignedLabels: string[], labels: Label[], labelCategories: LabelCategory[] }) {
    const labelObjs = labels?.filter((label: Label) => assignedLabels.includes(label._id as string))
    if (assignedLabels.length > 0) {
        return (
            <Flex gap="xs" justify="center" wrap="wrap">
                {labelObjs.map((label, idx) => {
                    var labelCategory: LabelCategory | undefined = undefined;
                    if (label.category) {
                        labelCategory = labelCategories.filter((l: LabelCategory) => l._id == label.category)[0]
                    }
                    return <LabelDisplay label={label} labelCategory={labelCategory} key={idx} />
                })}
            </Flex>
        )
    } else {
        return <Center><ThemeIcon color="red" radius="sm"><IconTagOff /></ThemeIcon></Center>
    }
}

function LabelDisplay({ label, labelCategory }: { label: Label, labelCategory?: LabelCategory }) {
    var labelCategoryDisplay: any | null = null
    if (labelCategory) {
        var labelCategoryDisplay: any | null = (
            <>
                <Badge fullWidth color={labelCategory.default_color} tt="none" radius="sm">Group: {labelCategory.name}</Badge>
                <Divider mt="xs" />
            </>
        )
    }
    let targetColor = label.color ? label.color : labelCategory?.default_color

    return (
        <HoverCard>
            <HoverCard.Target>
                <Badge color={targetColor} tt="none" radius="sm">{label.name}</Badge>
            </HoverCard.Target>
            <HoverCard.Dropdown maw={300} style={{ borderColor: targetColor }} >
                {labelCategoryDisplay}
                <Center><Text c={targetColor} fz="lg" fw={700}>{label.name}</Text></Center>
                <Text>{label.description}</Text>
            </HoverCard.Dropdown>
        </HoverCard>
    )
}