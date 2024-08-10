import { AreaChart, AreaChartType, LineChart } from "@mantine/charts";
import { Card, Center, SegmentedControl, Title } from "@mantine/core";
import _ from "lodash";
import { useMemo, useState } from "react";
import { categoryList, Item } from "../kdb-types";

/* Constants */
const colors = [
  'violet.6',
  'indigo.6',
  'pink.6',
  'red.7',
  'orange.6',
  'lime.7',
  'teal.6'
]

/* Cumulative */

export function CumulativeSpending({ items }: { items: Item[] }) {
  let validItems = items?.filter((item) => item.purchase_date && item.price)
  validItems = _.sortBy(validItems, 'purchase_date')

  const dateRange = useMemo(() => items ? populateDateRange(validItems[0].purchase_date as Date, validItems[validItems.length - 1].purchase_date as Date) : null, [validItems])

  if (!items || !dateRange) { return }

  let spendingAcc: any = {}
  let acc = 0
  let date_idx = 0
  let item_idx = 0
  while (date_idx < dateRange.length) {
    let date = dateRange[date_idx]
    let item = validItems[item_idx]
    let item_purchase_date = (item.purchase_date as Date).toDateString().slice(4)
    if (item_purchase_date === date) {
      acc += item.price as number
      item_idx++
    } else {
      date_idx++
    }
    spendingAcc[date] = acc
  }

  let data = Object.entries(spendingAcc).map(([date, spending]) => { return { date: date, spending: spending } })

  return (
    <Card>
      <Card.Section p="sm">
        <Title order={3} ta="center">Cumulative Spending</Title>
      </Card.Section>
      <Card.Section py="sm" px="xs">
        <LineChart
          h={300}
          data={data}
          dataKey="date"
          series={[{ name: 'spending', label: 'Cumulative Spending' }]}
          valueFormatter={(value => "$" + new Intl.NumberFormat('en-US').format(value))}
          curveType="step"
          withDots={false}
        />
      </Card.Section>
    </Card>
  )
}

export function CumulativeCount({ items }: { items: Item[] }) {
  let validItems = items?.filter((item) => item.purchase_date)
  validItems = _.sortBy(validItems, 'purchase_date')

  const dateRange = useMemo(() => items ? populateDateRange(validItems[0].purchase_date as Date, validItems[validItems.length - 1].purchase_date as Date) : null, [validItems])

  if (!items || !dateRange) { return }

  let countAcc: any = {}
  let acc = 0
  let date_idx = 0
  let item_idx = 0
  while (date_idx < dateRange.length) {
    let date = dateRange[date_idx]
    let item = validItems[item_idx]
    let item_purchase_date = (item.purchase_date as Date).toDateString().slice(4)
    if (item_purchase_date === date) {
      acc += 1
      item_idx++
    } else {
      date_idx++
    }
    countAcc[date] = acc
  }

  let data = Object.entries(countAcc).map(([date, count]) => { return { date: date, count: count } })

  return (
    <Card>
      <Card.Section p="sm">
        <Title order={3} ta="center">Cumulative Count</Title>
      </Card.Section>
      <Card.Section py="sm" px="xs">
        <LineChart
          h={300}
          data={data}
          dataKey="date"
          series={[{ name: 'count', label: 'Cumulative Count' }]}
          valueFormatter={(value => new Intl.NumberFormat('en-US').format(value))}
          curveType="step"
          withDots={false}
        />
      </Card.Section>
    </Card>
  )
}

/* Monthly */

export function MonthlySpending({ items }: { items: Item[] }) {
  if (!items) { return }

  let validItems = items?.filter((item) => item.purchase_date && item.price)
  validItems = _.sortBy(validItems, 'purchase_date')

  let monthlyAcc: any = {}
  validItems.forEach((item) => {
    let date = structuredClone(item.purchase_date as Date)
    date.setDate(1)
    let dateString = date.toDateString().slice(4)
    dateString = dateString.slice(0, 4) + dateString.slice(7)
    if (!(dateString in monthlyAcc)) {
      monthlyAcc[dateString] = item.price
    } else {
      monthlyAcc[dateString] += item.price
    }
  })

  let data = Object.entries(monthlyAcc).map(([month, spending]) => { return { date: month, spending: spending as number } })

  return (
    <Card>
      <Card.Section p="sm">
        <Title order={3} ta="center">Monthly Spending</Title>
      </Card.Section>
      <Card.Section py="sm" px="xs">
        <LineChart
          h={300}
          data={data}
          dataKey="date"
          series={[{ name: 'spending', label: 'Monthly Spending' }]}
          valueFormatter={(value => "$" + new Intl.NumberFormat('en-US').format(value))}
          curveType="monotone"
          withDots={false}
          type="gradient"
          gradientStops={[
            { offset: 0, color: 'red.6' },
            { offset: 20, color: 'orange.6' },
            { offset: 40, color: 'yellow.5' },
            { offset: 70, color: 'lime.5' },
            { offset: 80, color: 'cyan.5' },
            { offset: 100, color: 'blue.5' },
          ]}
        />
      </Card.Section>
    </Card>
  )
}

export function MonthlyCount({ items }: { items: Item[] }) {
  if (!items) { return }

  let validItems = items?.filter((item) => item.purchase_date && item.price)
  validItems = _.sortBy(validItems, 'purchase_date')

  let monthlyAcc: any = {}
  validItems.forEach((item) => {
    let date = structuredClone(item.purchase_date as Date)
    date.setDate(1)
    let dateString = date.toDateString().slice(4)
    dateString = dateString.slice(0, 4) + dateString.slice(7)
    if (!(dateString in monthlyAcc)) {
      monthlyAcc[dateString] = 1
    } else {
      monthlyAcc[dateString] += 1
    }
  })

  let data = Object.entries(monthlyAcc).map(([month, count]) => { return { date: month, count: count as number } })

  return (
    <Card>
      <Card.Section p="sm">
        <Title order={3} ta="center">Monthly Count</Title>
      </Card.Section>
      <Card.Section py="sm" px="xs">
        <LineChart
          h={300}
          data={data}
          dataKey="date"
          series={[{ name: 'count', label: 'Monthly Count' }]}
          valueFormatter={(value => new Intl.NumberFormat('en-US').format(value))}
          curveType="monotone"
          withDots={false}
        />
      </Card.Section>
    </Card>
  )
}

/* Category Distributions */

export function CategorySpendingDistribution({ items }: { items: Item[] }) {
  const [type, setType] = useState('percent')

  let validItems = items?.filter((item) => item.purchase_date && item.price)
  validItems = _.sortBy(validItems, 'purchase_date')

  const dateRange = useMemo(() => items ? populateDateRange(validItems[0].purchase_date as Date, validItems[validItems.length - 1].purchase_date as Date) : null, [validItems])

  if (!items || !dateRange) { return }

  let spendingAcc: any = {}
  let acc: any = {}
  categoryList.forEach((category) => {
    acc[category.value] = 0
  })
  let date_idx = 0
  let item_idx = 0
  while (date_idx < dateRange.length) {
    let date = dateRange[date_idx]
    let item = validItems[item_idx]
    let item_purchase_date = (item.purchase_date as Date).toDateString().slice(4)
    if (item_purchase_date === date) {
      acc[item.category] += item.price as number
      item_idx++
    } else {
      date_idx++
    }
    spendingAcc[date] = structuredClone(acc)
  }

  let data = Object.entries(spendingAcc).map(([date, spending], idx) => { return { date: date, ...(spending as Object), color: colors[idx] } })

  return (
    <Card>
      <Card.Section p="sm">
        <Title order={3} ta="center">Category Spending Distribution</Title>
      </Card.Section>
      <Card.Section py="sm" px="xs">
        <Center>
          <AreaChart
            h={300}
            data={data}
            dataKey="date"
            series={categoryList.map((category, idx) => { return { name: category.value, label: category.label, color: colors[idx] } })}
            type={type as AreaChartType}
            curveType="monotone"
            withDots={false}
            valueFormatter={(value => "$" + new Intl.NumberFormat('en-US').format(value))}
          />
        </Center>
      </Card.Section>
      <Card.Section pb="sm">
        <Center>
          <SegmentedControl
            value={type}
            onChange={setType}
            data={[
              { label: 'Percent', value: 'percent' },
              { label: 'Absolute', value: 'stacked' }
            ]}
          />
        </Center>
      </Card.Section>
    </Card>
  )
}

export function CategoryCountDistribution({ items }: { items: Item[] }) {
  const [type, setType] = useState('percent')

  let validItems = items?.filter((item) => item.purchase_date)
  validItems = _.sortBy(validItems, 'purchase_date')

  const dateRange = useMemo(() => items ? populateDateRange(validItems[0].purchase_date as Date, validItems[validItems.length - 1].purchase_date as Date) : null, [validItems])

  if (!items || !dateRange) { return }

  let countAcc: any = {}
  let acc: any = {}
  categoryList.forEach((category) => {
    acc[category.value] = 0
  })
  let date_idx = 0
  let item_idx = 0
  while (date_idx < dateRange.length) {
    let date = dateRange[date_idx]
    let item = validItems[item_idx]
    let item_purchase_date = (item.purchase_date as Date).toDateString().slice(4)
    if (item_purchase_date === date) {
      acc[item.category] += 1
      item_idx++
    } else {
      date_idx++
    }
    countAcc[date] = structuredClone(acc)
  }

  let data = Object.entries(countAcc).map(([date, count], idx) => { return { date: date, ...(count as Object), color: colors[idx] } })

  validItems.forEach((item) => {
    let category = item.category
    countAcc[category] += 1
    data.push({
      date: (item.purchase_date as Date).toDateString().slice(4),
      ...countAcc
    })
  })

  return (
    <Card>
      <Card.Section p="sm">
        <Title order={3} ta="center">Category Count Distribution</Title>
      </Card.Section>
      <Card.Section py="sm" px="xs">
        <Center>
          <AreaChart
            h={300}
            data={data}
            dataKey="date"
            series={categoryList.map((category, idx) => { return { name: category.value, label: category.label, color: colors[idx] } })}
            type={type as AreaChartType}
            curveType="monotone"
            withDots={false}
            valueFormatter={(value => new Intl.NumberFormat('en-US').format(value))}
          />
        </Center>
      </Card.Section>
      <Card.Section pb="sm">
        <Center>
          <SegmentedControl
            value={type}
            onChange={setType}
            data={[
              { label: 'Percent', value: 'percent' },
              { label: 'Absolute', value: 'stacked' }
            ]}
          />
        </Center>
      </Card.Section>
    </Card>
  )
}

/* Utilities */
function populateDateRange(start: Date, end: Date) {
  let startCopy = structuredClone(start)
  let endCopy = structuredClone(end)

  startCopy.setHours(0, 0, 0, 0)
  endCopy.setHours(0, 0, 0, 0)

  let dateRange = []
  while (startCopy < endCopy) {
    dateRange.push(startCopy.toDateString().slice(4))
    let nextDay = new Date(startCopy)
    nextDay.setDate(startCopy.getDate() + 1)
    startCopy = nextDay
  }

  return dateRange
}