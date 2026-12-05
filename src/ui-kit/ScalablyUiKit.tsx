import React, { useEffect, useMemo, useState } from 'react'
import { FigmaComponentsTab } from './FigmaComponentsTab'
import { AddComponentToBrief } from '../brief/AddToBrief'
import '../brief/brief.css'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  AuthPrompt,
  AutoScrollText,
  Avatar,
  AvatarFallback,
  AvatarGroup,
  BackToTop,
  Badge,
  BellIcon,
  BlockEditor,
  BottomNavigation,
  BottomNavigationItem,
  Box,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Carousel,
  CelebrationModal,
  CheckBox,
  CheckBoxGroup,
  CheckIcon,
  CircularProgress,
  CodeInput,
  Collapsible,
  ConfirmDialog,
  Countdown,
  DateInput,
  DatePicker,
  DialogHost,
  Divider,
  Drawer,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle,
  FileUpload,
  HomeIcon,
  IconButton,
  IconBadge,
  ImageCropPlayground,
  Input,
  List,
  ListItem,
  ListItemText,
  LoadingSpinner,
  Logo,
  Modal,
  MonthInput,
  MonthPicker,
  MultipleSelectionButton,
  Pagination,
  PasswordInput,
  Popover,
  ProgressBar,
  QuantityInput,
  Radio,
  RadioGroup,
  RangeSlider,
  Rating,
  RichTextEditor,
  RichTextViewer,
  ScalablyUIProvider,
  SearchIcon,
  SearchInput,
  Select,
  SettingsIcon,
  Skeleton,
  SkeletonText,
  Stack,
  StatusBadge,
  Step,
  StepDescription,
  StepIndicator,
  StepLabel,
  StepTitle,
  Stepper,
  Switch,
  TabItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  TagInput,
  TextField,
  Textarea,
  ThemeStudio,
  TimePicker,
  Toaster,
  Tooltip,
  UserIcon,
  VerifiedBadge,
  ViewToggle,
  YearInput,
  YearPicker,
  toast,
  PlusIcon,
  EditIcon,
  DeleteIcon,
  CopyIcon,
  FilterIcon,
  ShareIcon,
  DownloadIcon,
  LikeIcon,
  StarIcon,
  Grid,
  GridIcon,
  ListIcon
} from '@scalably/ui'

export const UI_KIT_SECTIONS = [
  { id: 'theme', label: 'Theme' },
  { id: 'buttons', label: 'Buttons' },
  { id: 'inputs', label: 'Inputs' },
  { id: 'pickers', label: 'Pickers' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'data', label: 'Data' },
  { id: 'layout', label: 'Layout' },
  { id: 'nav', label: 'Nav' },
  { id: 'overlay', label: 'Overlay' },
  { id: 'media', label: 'Media' },
  { id: 'editors', label: 'Editors' },
  { id: 'brand', label: 'Brand' },
  { id: 'icons', label: 'Icons' }
] as const

function Section({
  id,
  title,
  hint,
  components,
  children
}: {
  id: string
  title: string
  hint?: string
  /** @scalably/ui component names to one-click into Design Brief */
  components?: string[]
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-24 mb-12 text-[#232323]">
      <div className="mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold text-[#232323]">{title}</h2>
          {components?.map((name) => (
            <AddComponentToBrief key={name} componentName={name} />
          ))}
        </div>
        {hint ? <p className="text-sm text-[#777E90] mt-1">{hint}</p> : null}
      </div>
      {children}
    </section>
  )
}

function Panel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-xl border border-[#E6E8EC] bg-white text-[#232323] p-5 ${className}`}
    >
      {children}
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#777E90] mb-2">
      {children}
    </p>
  )
}

/**
 * TipTap RichTextEditor / BlockEditor throw during mount under React StrictMode
 * ("editor view is not available" in RichTextPlusMenu) and unmount the entire
 * #ui tree. Keep them opt-in so the rest of the @scalably/ui catalog stays up.
 */
function TipTapDemoSlot({
  label,
  children
}: {
  label: string
  children: React.ReactNode
}) {
  const [mounted, setMounted] = useState(false)

  if (!mounted) {
    return (
      <div className="flex flex-wrap items-center gap-2 py-1">
        <Button variant="outline" size="sm" onClick={() => setMounted(true)}>
          Load {label}
        </Button>
        <span className="text-[11px] text-[#777E90]">
          Mount on demand (avoids TipTap StrictMode crash on #ui).
        </span>
      </div>
    )
  }

  return <>{children}</>
}

/**
 * Studio · UI — live catalog from npm `@scalably/ui` (package components only).
 */
export default function ScalablyUiKit() {
  const [checked, setChecked] = useState(true)
  const [checks, setChecks] = useState<string[]>(['a'])
  const [radio, setRadio] = useState('a')
  const [on, setOn] = useState(true)
  const [selectVal, setSelectVal] = useState('lumaris')
  const [tags, setTags] = useState(['scalably', 'ui'])
  const [qty, setQty] = useState(2)
  const [range, setRange] = useState<number | [number, number]>(40)
  const [date, setDate] = useState<Date | null>(new Date())
  const [month, setMonth] = useState<Date | null>(new Date())
  const [year, setYear] = useState<number | null>(new Date().getFullYear())
  const [time, setTime] = useState<Date | null>(new Date())
  const [navTab, setNavTab] = useState('home')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [celebrateOpen, setCelebrateOpen] = useState(false)
  const [rte, setRte] = useState('<p>Hello from <strong>RichTextEditor</strong></p>')
  const [multiActive, setMultiActive] = useState(false)
  const [catalogTab, setCatalogTab] = useState<'scalably' | 'figma'>('scalably')
  const [figmaCount, setFigmaCount] = useState<number>(0)

  useEffect(() => {
    fetch('/__figma-sync?role=figma-components', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.items)) setFigmaCount(d.items.length)
      })
      .catch(() => null)
    const onOpenFigmaComp = () => setCatalogTab('figma')
    window.addEventListener('scalably-open-figma-component', onOpenFigmaComp)
    return () => window.removeEventListener('scalably-open-figma-component', onOpenFigmaComp)
  }, [])

  const selectOptions = useMemo(
    () => [
      { value: 'lumaris', label: 'Lumaris' },
      { value: 'ant', label: 'Ant' },
      { value: 'beat', label: 'Beat' }
    ],
    []
  )

  const countdownTarget = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() + 3)
    return d
  }, [])

  return (
    <ScalablyUIProvider>
      <Toaster />
      <DialogHost />
      <BackToTop showAfter={400} />

      <div className="min-h-screen bg-[#F8FAFF] text-[#232323] pb-24">
        <header className="sticky top-0 z-20 border-b border-[#E6E8EC] bg-white/95 backdrop-blur">
          <div className="max-w-[1100px] mx-auto px-5 md:px-8 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#36499B]">
                  {catalogTab === 'scalably' ? '@scalably/ui' : 'Figma Library'}
                </p>
                <p className="text-[13px] font-medium text-[#232323] truncate">
                  {catalogTab === 'scalably'
                    ? 'Full package catalog · v0.23.5'
                    : 'Components pushed from Figma Desktop'}
                </p>
              </div>

              {/* Tab switcher: @scalably/ui vs Figma Components */}
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] border border-[#E6E8EC] shrink-0">
                <button
                  type="button"
                  onClick={() => setCatalogTab('scalably')}
                  className={`h-7 px-2.5 rounded-md text-[11.5px] font-medium transition cursor-pointer ${
                    catalogTab === 'scalably'
                      ? 'bg-[#36499B] text-white shadow-xs'
                      : 'text-[#777E90] hover:text-[#232323]'
                  }`}
                >
                  @scalably/ui
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogTab('figma')}
                  className={`h-7 px-2.5 rounded-md text-[11.5px] font-medium transition cursor-pointer inline-flex items-center gap-1.5 ${
                    catalogTab === 'figma'
                      ? 'bg-[#36499B] text-white shadow-xs'
                      : 'text-[#777E90] hover:text-[#232323]'
                  }`}
                >
                  <span>Figma Components</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] ${
                      catalogTab === 'figma'
                        ? 'bg-white/20 text-white'
                        : 'bg-[#E1EAF8] text-[#36499B]'
                    }`}
                  >
                    {figmaCount}
                  </span>
                </button>
              </div>
            </div>
            <a
              href="https://scalably.com/dev/storybook"
              target="_blank"
              rel="noreferrer"
              className="text-[12px] font-medium text-[#2772F0] hover:underline shrink-0"
            >
              Storybook ↗
            </a>
          </div>
          {catalogTab === 'scalably' && (
            <div className="max-w-[1100px] mx-auto px-5 md:px-8 pb-3 flex gap-1 overflow-x-auto">
              {UI_KIT_SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-medium text-[#777E90] hover:bg-[#E1EAF8] hover:text-[#36499B]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          )}
        </header>

        {catalogTab === 'figma' ? (
          <FigmaComponentsTab onCountChange={setFigmaCount} />
        ) : (
        <div className="max-w-[1100px] mx-auto px-5 md:px-8 py-8">
          {/* Theme */}
          <Section id="theme" title="ThemeStudio" hint="Built-in theme workbench from package" components={['ThemeStudio']}>
            <div className="rounded-xl border border-[#E6E8EC] overflow-hidden bg-white min-h-[480px] text-[#232323]">
              <ThemeStudio title="Scalably Theme Studio" />
            </div>
          </Section>

          {/* Buttons */}
          <Section
            id="buttons"
            title="Buttons"
            hint="Button · IconButton · MultipleSelectionButton"
            components={['Button', 'IconButton', 'MultipleSelectionButton']}
          >
            <div className="sui-space-y-4">
              <Panel className="sui-flex sui-flex-wrap sui-gap-3 sui-items-center">
                <Label>Button</Label>
                <div className="sui-w-full sui-flex sui-flex-wrap sui-gap-3 sui-items-center">
                  <Button variant="default">Default</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="text">Text</Button>
                  <Button variant="link">Link</Button>
                  <Button variant="destructive">Destructive</Button>
                  <Button size="sm">Small</Button>
                  <Button size="lg">Large</Button>
                  <Button loading>Loading</Button>
                  <Button disabled>Disabled</Button>
                  <Button leftIcon={<PlusIcon />}>With icon</Button>
                </div>
              </Panel>
              <Panel className="sui-flex sui-flex-wrap sui-gap-3 sui-items-center">
                <Label>IconButton</Label>
                <div className="sui-w-full sui-flex sui-flex-wrap sui-gap-2">
                  <IconButton aria-label="Search" icon={<SearchIcon />} />
                  <IconButton aria-label="Edit" variant="outline" icon={<EditIcon />} />
                  <IconButton aria-label="Delete" variant="destructive" icon={<DeleteIcon />} />
                  <IconButton aria-label="Settings" shape="square" icon={<SettingsIcon />} />
                </div>
              </Panel>
              <Panel>
                <Label>MultipleSelectionButton</Label>
                <MultipleSelectionButton
                  active={multiActive}
                  onActiveChange={setMultiActive}
                  selectedCount={3}
                  actions={<Button size="sm">Delete</Button>}
                />
              </Panel>
            </div>
          </Section>

          {/* Inputs */}
          <Section
            id="inputs"
            title="Inputs"
            hint="TextField · Input · Search · Password · Quantity · Code · Tag · Select · Check · Radio · Switch · RangeSlider"
            components={[
              'TextField',
              'Input',
              'SearchInput',
              'PasswordInput',
              'QuantityInput',
              'CodeInput',
              'TagInput',
              'Select',
              'CheckBox',
              'RadioGroup',
              'Switch',
              'RangeSlider',
              'Textarea'
            ]}
          >
            <Panel className="sui-grid sm:sui-grid-cols-2 sui-gap-4">
              <TextField label="TextField" placeholder="Enter text…" />
              <Input label="Input" placeholder="Native-style input…" />
              <SearchInput placeholder="Search…" />
              <PasswordInput label="Password" placeholder="••••••••" />
              <QuantityInput label="Quantity" value={qty} onChange={setQty} min={0} max={99} />
              <Select
                label="Select"
                options={selectOptions}
                value={selectVal}
                onChange={(v) => setSelectVal(Array.isArray(v) ? v[0] ?? '' : v)}
              />
              <TagInput label="TagInput" value={tags} onChange={setTags} placeholder="Add tag…" />
              <div>
                <Label>CodeInput / OtpInput</Label>
                <CodeInput variant="inline" length={4} expectedCode="1234" />
              </div>
              <div className="sui-flex sui-flex-col sui-gap-3">
                <CheckBox
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                  label="CheckBox"
                />
                <CheckBoxGroup
                  legend="CheckBoxGroup"
                  name="demo-checks"
                  options={[
                    { value: 'a', label: 'Alpha' },
                    { value: 'b', label: 'Beta' },
                    { value: 'c', label: 'Gamma' }
                  ]}
                  value={checks}
                  onChange={setChecks}
                />
                <RadioGroup value={radio} onChange={setRadio} legend="RadioGroup">
                  <Radio value="a" label="Option A" />
                  <Radio value="b" label="Option B" />
                </RadioGroup>
                <Switch checked={on} onChange={(e) => setOn(e.target.checked)} label="Switch" />
              </div>
              <div>
                <Label>RangeSlider</Label>
                <RangeSlider value={range} onChange={setRange} min={0} max={100} />
                <Textarea label="Textarea" placeholder="Notes…" rows={3} className="sui-mt-4" />
              </div>
            </Panel>
          </Section>

          {/* Pickers */}
          <Section
            id="pickers"
            title="Date & time pickers"
            hint="Date · Month · Year · Time"
            components={['DatePicker', 'DateInput', 'MonthPicker', 'YearPicker', 'TimePicker']}
          >
            <Panel className="sui-grid sm:sui-grid-cols-2 sui-gap-4">
              <DatePicker value={date} onChange={setDate} />
              <DateInput value={date} onChange={setDate} label="DateInput" />
              <MonthPicker value={month} onChange={setMonth} />
              <MonthInput value={month} onChange={setMonth} label="MonthInput" />
              <YearPicker mode="single" value={year ?? undefined} onChange={(v) => setYear(typeof v === 'number' ? v : null)} />
              <YearInput mode="single" value={year} onChange={setYear} label="YearInput" />
              <TimePicker value={time} onChange={setTime} />
            </Panel>
          </Section>

          {/* Feedback */}
          <Section
            id="feedback"
            title="Feedback"
            hint="Alert · Badge · Status · Progress · Skeleton · Empty · Loading · Countdown · Toast"
            components={[
              'Alert',
              'StatusBadge',
              'Badge',
              'Tag',
              'ProgressBar',
              'CircularProgress',
              'Skeleton',
              'EmptyState',
              'LoadingSpinner',
              'Countdown',
              'Toaster'
            ]}
          >
            <div className="sui-space-y-4">
              <Alert status="info" title="Info" description="Alert from @scalably/ui" />
              <Alert status="success" title="Success" description="Order completed" />
              <Alert status="warning" title="Warning" description="Check your settings" />
              <Alert status="error">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>Something went wrong</AlertDescription>
              </Alert>
              <Panel className="sui-flex sui-flex-wrap sui-gap-3 sui-items-center">
                <StatusBadge status="success">Active</StatusBadge>
                <StatusBadge status="warning">Pending</StatusBadge>
                <StatusBadge status="error">Failed</StatusBadge>
                <StatusBadge status="info">Info</StatusBadge>
                <Badge content="NEW" />
                <Tag label="Tag" />
                <VerifiedBadge />
                <IconBadge icon={<BellIcon />} count={5} />
              </Panel>
              <Panel className="sui-grid sm:sui-grid-cols-2 sui-gap-4 sui-items-center">
                <ProgressBar currentValue={64} maxValue={100} showValue label="ProgressBar" />
                <div className="sui-flex sui-gap-4 sui-items-center">
                  <CircularProgress variant="indeterminate" />
                  <CircularProgress variant="determinate" value={72} />
                  <LoadingSpinner size={28} message="Loading…" initialDelay={0} />
                </div>
                <Skeleton className="sui-h-4 sui-w-full" />
                <SkeletonText lines={3} />
              </Panel>
              <Panel>
                <EmptyState>
                  <EmptyStateTitle>EmptyState</EmptyStateTitle>
                  <EmptyStateDescription>No items yet — from package</EmptyStateDescription>
                </EmptyState>
              </Panel>
              <Panel className="sui-flex sui-flex-wrap sui-gap-3 sui-items-center">
                <Countdown targetDate={countdownTarget} label="Countdown" />
                <Button variant="secondary" onClick={() => toast.success('Toast from @scalably/ui')}>
                  Show toast
                </Button>
              </Panel>
            </div>
          </Section>

          {/* Data */}
          <Section
            id="data"
            title="Data display"
            hint="Card · Avatar · Rating · Accordion · AutoScrollText"
            components={['Card', 'Avatar', 'AvatarGroup', 'Rating', 'Accordion', 'Divider', 'AutoScrollText']}
          >
            <div className="sui-grid md:sui-grid-cols-2 sui-gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Card</CardTitle>
                  <CardDescription>CardHeader / Content / Footer</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="sui-flex sui-items-center sui-gap-3">
                    <AvatarGroup>
                      <Avatar>
                        <AvatarFallback>SC</AvatarFallback>
                      </Avatar>
                      <Avatar>
                        <AvatarFallback>UI</AvatarFallback>
                      </Avatar>
                    </AvatarGroup>
                    <div>
                      <p className="sui-text-sm sui-font-medium">Scalably</p>
                      <Rating value={4.5} readOnly precision={0.5} />
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button size="sm">Action</Button>
                </CardFooter>
              </Card>
              <Panel>
                <Accordion type="single" collapsible defaultValue="1">
                  <AccordionItem value="1">
                    <AccordionTrigger>Accordion item</AccordionTrigger>
                    <AccordionContent>Content from Accordion in @scalably/ui</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="2">
                    <AccordionTrigger>Another item</AccordionTrigger>
                    <AccordionContent>More package content</AccordionContent>
                  </AccordionItem>
                </Accordion>
                <Divider className="sui-my-4" />
                <AutoScrollText>AutoScrollText · long marquee content scrolling horizontally when overflow · @scalably/ui</AutoScrollText>
              </Panel>
            </div>
          </Section>

          {/* Layout */}
          <Section
            id="layout"
            title="Layout & collections"
            hint="Box · Stack · Grid · List · Table · Pagination · Stepper · Carousel · ViewToggle"
            components={[
              'Box',
              'Stack',
              'Grid',
              'List',
              'Table',
              'Pagination',
              'Stepper',
              'Carousel',
              'ViewToggle'
            ]}
          >
            <div className="sui-space-y-4">
              <Panel>
                <Label>Box · Stack · Grid</Label>
                <Stack spacing={3}>
                  <Box className="sui-p-3 sui-rounded-lg sui-bg-[#E1EAF8]">Box</Box>
                  <Grid className="sui-grid-cols-3 sui-gap-2">
                    <Box className="sui-p-3 sui-rounded-lg sui-bg-[#F4F5F6]">1</Box>
                    <Box className="sui-p-3 sui-rounded-lg sui-bg-[#F4F5F6]">2</Box>
                    <Box className="sui-p-3 sui-rounded-lg sui-bg-[#F4F5F6]">3</Box>
                  </Grid>
                </Stack>
              </Panel>
              <Panel>
                <Label>List</Label>
                <List bordered>
                  <ListItem>
                    <ListItemText primary="List item one" secondary="Secondary text" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="List item two" secondary="More detail" />
                  </ListItem>
                </List>
              </Panel>
              <Panel className="sui-overflow-x-auto">
                <Label>Table</Label>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>Order #1024</TableCell>
                      <TableCell>
                        <StatusBadge status="success">Paid</StatusBadge>
                      </TableCell>
                      <TableCell>$128</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Order #1025</TableCell>
                      <TableCell>
                        <StatusBadge status="warning">Pending</StatusBadge>
                      </TableCell>
                      <TableCell>$64</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Panel>
              <Panel className="sui-flex sui-flex-wrap sui-gap-4 sui-items-center sui-justify-between">
                <Pagination total={50} pageSize={10} page={page} onPageChange={setPage} />
                <ViewToggle value={view} onChange={setView} />
              </Panel>
              <Panel>
                <Label>Stepper</Label>
                <Stepper activeStep={1}>
                  <Step>
                    <StepIndicator />
                    <StepLabel>
                      <StepTitle>Details</StepTitle>
                      <StepDescription>Basic info</StepDescription>
                    </StepLabel>
                  </Step>
                  <Step>
                    <StepIndicator />
                    <StepLabel>
                      <StepTitle>Review</StepTitle>
                      <StepDescription>Confirm</StepDescription>
                    </StepLabel>
                  </Step>
                  <Step>
                    <StepIndicator />
                    <StepLabel>
                      <StepTitle>Done</StepTitle>
                      <StepDescription>Finish</StepDescription>
                    </StepLabel>
                  </Step>
                </Stepper>
              </Panel>
              <Panel>
                <Label>Carousel</Label>
                <Carousel>
                  {['One', 'Two', 'Three', 'Four'].map((t) => (
                    <Card key={t} className="sui-min-w-[200px] sui-mr-3">
                      <CardContent className="sui-py-8 sui-text-center">{t}</CardContent>
                    </Card>
                  ))}
                </Carousel>
              </Panel>
            </div>
          </Section>

          {/* Nav */}
          <Section
            id="nav"
            title="Navigation"
            hint="Tabs · TabItem · Breadcrumb · Collapsible · BottomNavigation"
            components={['Tabs', 'TabItem', 'Breadcrumb', 'Collapsible', 'BottomNavigation']}
          >
            <div className="sui-space-y-4">
              <Panel>
                <Breadcrumb
                  items={[
                    { label: 'Home', href: '#' },
                    { label: 'Studio', href: '#' },
                    { label: 'UI Kit' }
                  ]}
                />
              </Panel>
              <Panel>
                <Tabs defaultValue="one">
                  <TabsList>
                    <TabsTrigger value="one">Overview</TabsTrigger>
                    <TabsTrigger value="two">Items</TabsTrigger>
                    <TabsTrigger value="three">Members</TabsTrigger>
                  </TabsList>
                  <TabsContent value="one" className="sui-pt-4">
                    <p className="sui-text-sm">TabsContent · Overview</p>
                  </TabsContent>
                  <TabsContent value="two" className="sui-pt-4">
                    <p className="sui-text-sm">TabsContent · Items</p>
                  </TabsContent>
                  <TabsContent value="three" className="sui-pt-4">
                    <p className="sui-text-sm">TabsContent · Members</p>
                  </TabsContent>
                </Tabs>
              </Panel>
              <Panel>
                <TabItem
                  items={[
                    { title: 'Overview', content: <p className="sui-text-sm sui-pt-3">TabItem · Overview</p> },
                    { title: 'Reviews', content: <p className="sui-text-sm sui-pt-3">TabItem · Reviews</p> },
                    { title: 'Settings', content: <p className="sui-text-sm sui-pt-3">TabItem · Settings</p> }
                  ]}
                  oneView
                />
              </Panel>
              <Panel>
                <Collapsible title="Collapsible — click to expand">
                  Hidden content from Collapsible in @scalably/ui.
                </Collapsible>
              </Panel>
              <Panel>
                <Label>BottomNavigation</Label>
                <BottomNavigation value={navTab} onValueChange={setNavTab}>
                  <BottomNavigationItem value="home" icon={<HomeIcon />} label="Home" />
                  <BottomNavigationItem value="search" icon={<SearchIcon />} label="Search" />
                  <BottomNavigationItem value="profile" icon={<UserIcon />} label="Profile" />
                </BottomNavigation>
              </Panel>
            </div>
          </Section>

          {/* Overlay */}
          <Section
            id="overlay"
            title="Overlay"
            hint="Tooltip · Modal · Drawer · Popover · DropdownMenu · Confirm · Celebration · AuthPrompt"
            components={[
              'Tooltip',
              'Modal',
              'Drawer',
              'Popover',
              'DropdownMenu',
              'ConfirmDialog',
              'CelebrationModal',
              'AuthPrompt'
            ]}
          >
            <Panel className="sui-flex sui-flex-wrap sui-gap-3">
              <Tooltip content="Tooltip from @scalably/ui">
                <Button variant="outline">Tooltip</Button>
              </Tooltip>
              <Button onClick={() => setModalOpen(true)}>Modal</Button>
              <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                Drawer
              </Button>
              <Popover
                trigger={<Button variant="outline">Popover</Button>}
                title="Popover"
                description="Convenience API from package"
                content={<p className="sui-text-sm">Popover body content</p>}
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">DropdownMenu</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>Edit</DropdownMenuItem>
                  <DropdownMenuItem>Duplicate</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Delete</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
                ConfirmDialog
              </Button>
              <Button variant="secondary" onClick={() => setCelebrateOpen(true)}>
                CelebrationModal
              </Button>
            </Panel>
            <Panel className="sui-mt-4">
              <AuthPrompt />
            </Panel>

            <Modal
              open={modalOpen}
              onClose={() => setModalOpen(false)}
              title="Modal"
              description="Convenience Modal from @scalably/ui"
              footer={
                <>
                  <Button variant="outline" onClick={() => setModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => setModalOpen(false)}>Save</Button>
                </>
              }
            >
              <p className="sui-text-sm">Modal body content</p>
            </Modal>

            <Drawer
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              title="Drawer"
              description="Slide-over from package"
              footer={<Button onClick={() => setDrawerOpen(false)}>Done</Button>}
            >
              <p className="sui-text-sm">Drawer body</p>
            </Drawer>

            <ConfirmDialog
              open={confirmOpen}
              onClose={() => setConfirmOpen(false)}
              onConfirm={() => setConfirmOpen(false)}
              title="Delete item?"
              description="This action cannot be undone."
              variant="danger"
            />

            <CelebrationModal open={celebrateOpen} onClose={() => setCelebrateOpen(false)} title="Congrats!">
              <p>CelebrationModal from @scalably/ui</p>
            </CelebrationModal>
          </Section>

          {/* Media */}
          <Section
            id="media"
            title="Media & upload"
            hint="FileUpload · ImageCropPlayground"
            components={['FileUpload', 'ImageCropPlayground']}
          >
            <div className="sui-space-y-4">
              <Panel>
                <FileUpload acceptedFileTypes={['image/*']} maxFiles={3} />
              </Panel>
              <div className="sui-rounded-xl sui-border sui-border-[#E6E8EC] sui-overflow-hidden sui-bg-white sui-min-h-[360px]">
                <ImageCropPlayground title="ImageCropPlayground" />
              </div>
            </div>
          </Section>

          {/* Editors */}
          <Section
            id="editors"
            title="Editors"
            hint="RichTextEditor · RichTextViewer · BlockEditor"
            components={['RichTextEditor', 'RichTextViewer', 'BlockEditor']}
          >
            <div className="sui-space-y-4">
              <Panel>
                <Label>RichTextEditor</Label>
                <TipTapDemoSlot label="RichTextEditor">
                  <RichTextEditor
                    label="RichTextEditor"
                    value={rte}
                    onChange={setRte}
                    minHeight="140px"
                    toolbarMode="basic"
                  />
                </TipTapDemoSlot>
              </Panel>
              <Panel>
                <Label>RichTextViewer</Label>
                <RichTextViewer content={rte} />
              </Panel>
              <Panel className="sui-min-h-[280px]">
                <Label>BlockEditor</Label>
                <TipTapDemoSlot label="BlockEditor">
                  <BlockEditor initialData="<p>Block editor content</p>" />
                </TipTapDemoSlot>
              </Panel>
            </div>
          </Section>

          {/* Brand */}
          <Section id="brand" title="Brand & chrome" hint="Logo · BackToTop (scroll down to see)" components={['Logo', 'BackToTop']}>
            <Panel className="sui-flex sui-flex-wrap sui-gap-6 sui-items-center">
              <Logo variant="app" />
              <Logo variant="campaign" />
              <Logo variant="membership" />
              <Logo variant="icon" />
            </Panel>
          </Section>

          {/* Icons sample */}
          <Section id="icons" title="Icons (sample)" hint="Package exports 100+ *Icon components — sample below">
            <Panel className="sui-flex sui-flex-wrap sui-gap-4 sui-items-center sui-text-[#232323]">
              {[
                ['Home', <HomeIcon key="h" />],
                ['Search', <SearchIcon key="s" />],
                ['User', <UserIcon key="u" />],
                ['Settings', <SettingsIcon key="g" />],
                ['Bell', <BellIcon key="b" />],
                ['Plus', <PlusIcon key="p" />],
                ['Edit', <EditIcon key="e" />],
                ['Delete', <DeleteIcon key="t" />],
                ['Copy', <CopyIcon key="c" />],
                ['Filter', <FilterIcon key="f" />],
                ['Share', <ShareIcon key="sh" />],
                ['Download', <DownloadIcon key="d" />],
                ['Like', <LikeIcon key="lk" />],
                ['Star', <StarIcon key="st" />],
                ['Check', <CheckIcon key="ck" />],
                ['Grid', <GridIcon key="gr" />],
                ['List', <ListIcon key="li" />]
              ].map(([name, icon]) => (
                <div key={String(name)} className="sui-flex sui-flex-col sui-items-center sui-gap-1 sui-w-14">
                  <span className="sui-w-6 sui-h-6 sui-flex sui-items-center sui-justify-center">{icon}</span>
                  <span className="sui-text-[10px] sui-text-[#777E90]">{name}</span>
                </div>
              ))}
            </Panel>
          </Section>

          <p className="sui-text-xs sui-text-[#777E90] sui-pb-8">
            Source: npm <code className="sui-font-mono">@scalably/ui@0.23.5</code> · full docs{' '}
            <a
              className="sui-text-[#2772F0]"
              href="https://scalably.com/dev/storybook"
              target="_blank"
              rel="noreferrer"
            >
              scalably.com/dev/storybook
            </a>
          </p>
        </div>
        )}
      </div>
    </ScalablyUIProvider>
  )
}
