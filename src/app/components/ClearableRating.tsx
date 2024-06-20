import { ActionIcon, Card, Group, Rating, RatingProps } from "@mantine/core";
import { IconCross, IconX } from "@tabler/icons-react";

export function ClearableRating(props: RatingProps) {

    let { m, mx, my, ms, me, mt, mb, ml, mr, p, px, py, ps, pe, pt, pb, pl, pr, ...ratingProps } = props

    function reset() {
        if (ratingProps.onChange) {
            ratingProps.onChange(0)
        }
    }

    return (
        <Card m={m} mx={mx} my={my} ms={ms} me={me} mt={mt} mb={mb} ml={ml} mr={mr} p={p || "xs"} px={px} py={py} ps={ps} pe={pe} pt={pt} pb={pb} pl={pl} pr={pr}>
            <Group>
                <Rating {...ratingProps} />
                <ActionIcon variant="subtle" color="red" onClick={reset}><IconX /></ActionIcon>
            </Group>
        </Card>
    )
}