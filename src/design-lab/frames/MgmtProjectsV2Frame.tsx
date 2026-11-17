import React, { useEffect, useMemo, useState } from 'react'
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  Button,
  Input,
  LoadingSpinner,
  Pagination,
  PlusIcon,
  ScalablyUIProvider,
  SearchIcon,
  Step,
  StepDescription,
  StepIndicator,
  StepLabel,
  Stepper,
  StepTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@scalably/ui'
import { LabModal } from '../labPortal'

type ProjectStatus = 'active' | 'draft'

type Project = {
  id: string
  name: string
  intro: string
  status: ProjectStatus
  passes: number
  gifts: number
  products: number
  leaders: { initials: string; name: string }[]
}

const SEED: Project[] = [
  {
    id: 'p1',
    name: 'Project Alpha Test Renamed',
    intro: 'Flagship membership passes for Lumaris members',
    status: 'active',
    passes: 12,
    gifts: 4,
    products: 8,
    leaders: [
      { initials: 'AK', name: 'Aya Kim' },
      { initials: 'JL', name: 'Jordan Lee' },
      { initials: 'MR', name: 'Mina R.' }
    ]
  },
  {
    id: 'p2',
    name: 'Ascension 2026',
    intro: 'Season campaign with limited drops',
    status: 'active',
    passes: 6,
    gifts: 2,
    products: 3,
    leaders: [
      { initials: 'TH', name: 'Tom H.' },
      { initials: 'SC', name: 'Scalably' }
    ]
  },
  {
    id: 'p3',
    name: 'AutoTest Project 9163',
    intro: 'Internal QA sandbox — safe to edit',
    status: 'draft',
    passes: 1,
    gifts: 0,
    products: 1,
    leaders: [{ initials: 'QA', name: 'QA Bot' }]
  },
  {
    id: 'p4',
    name: 'Project 2026',
    intro: 'New year product lane',
    status: 'active',
    passes: 3,
    gifts: 1,
    products: 5,
    leaders: [
      { initials: 'NK', name: 'Nora K.' },
      { initials: 'EV', name: 'Evan' },
      { initials: 'PL', name: 'Paul' },
      { initials: 'YT', name: 'Yuri T.' }
    ]
  },
  {
    id: 'p5',
    name: 'TOT · JACKit',
    intro: 'Partner collab merch + passes',
    status: 'draft',
    passes: 2,
    gifts: 3,
    products: 2,
    leaders: [
      { initials: 'JK', name: 'Jack' },
      { initials: 'LM', name: 'Lumaris' }
    ]
  },
  {
    id: 'p6',
    name: 'Introduction testing drawer',
    intro: 'Drawer submit flow verification',
    status: 'draft',
    passes: 0,
    gifts: 0,
    products: 0,
    leaders: [{ initials: 'DV', name: 'Dev' }]
  }
]

const PAGE_SIZE = 4
const PRIMARY = '#36499B'
const SUCCESS = '#10B981'
const INFO = '#2772F0'

/**
 * Management · Projects v2 — Lab redesign of auth-community-147-projects.
 * Product intent: list / create / manage community projects.
 * Uses Brief @scalably/ui: Button, Input, Table, Pagination, AvatarGroup,
 * LoadingSpinner, Modal, Stepper + palette primary / success / info.
 */
export default function MgmtProjectsV2Frame() {
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<Project[]>(SEED)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [draftName, setDraftName] = useState('')
  const [draftIntro, setDraftIntro] = useState('')
  const [draftLeader, setDraftLeader] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 700)
    return () => window.clearTimeout(t)
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return projects
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.intro.toLowerCase().includes(q) ||
        p.leaders.some((l) => l.name.toLowerCase().includes(q))
    )
  }, [projects, query])

  const total = filtered.length
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  function openCreate() {
    setStep(0)
    setDraftName('')
    setDraftIntro('')
    setDraftLeader('')
    setModalOpen(true)
  }

  function closeCreate() {
    if (saving) return
    setModalOpen(false)
  }

  function nextStep() {
    setStep((s) => Math.min(2, s + 1))
  }

  function prevStep() {
    setStep((s) => Math.max(0, s - 1))
  }

  function createProject() {
    if (!draftName.trim()) {
      setStep(0)
      return
    }
    setSaving(true)
    window.setTimeout(() => {
      const initials = (draftLeader || 'GL')
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'GL'
      setProjects((prev) => [
        {
          id: `p-${Date.now()}`,
          name: draftName.trim(),
          intro: draftIntro.trim() || 'New community project',
          status: 'draft',
          passes: 0,
          gifts: 0,
          products: 0,
          leaders: [{ initials, name: draftLeader.trim() || 'Group Leader' }]
        },
        ...prev
      ])
      setSaving(false)
      setModalOpen(false)
      setPage(1)
      setQuery('')
    }, 500)
  }

  return (
    <ScalablyUIProvider>
      <div
        className="mgmt-projects-v2 min-h-full"
        style={
          {
            '--mgmt-primary': PRIMARY,
            '--mgmt-success': SUCCESS,
            '--mgmt-info': INFO,
            background:
              'radial-gradient(120% 80% at 0% 0%, rgba(54,73,155,0.12) 0%, transparent 55%), radial-gradient(90% 60% at 100% 0%, rgba(39,114,240,0.10) 0%, transparent 50%), linear-gradient(180deg, #F4F7FD 0%, #F8FAFF 40%, #EEF2FA 100%)',
            fontFamily: "Poppins, 'Noto Sans JP', system-ui, sans-serif",
            color: '#232323'
          } as React.CSSProperties
        }
      >
        <style>{`
          .mgmt-projects-v2 .mgmt-fade {
            animation: mgmtFadeIn 480ms ease-out both;
          }
          .mgmt-projects-v2 .mgmt-rise {
            animation: mgmtRise 560ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .mgmt-projects-v2 .mgmt-row {
            transition: background 180ms ease, transform 180ms ease;
          }
          .mgmt-projects-v2 .mgmt-row:hover {
            background: rgba(54, 73, 155, 0.04);
          }
          .mgmt-projects-v2 .mgmt-status-active {
            color: var(--mgmt-success);
            background: rgba(16, 185, 129, 0.12);
          }
          .mgmt-projects-v2 .mgmt-status-draft {
            color: var(--mgmt-info);
            background: rgba(39, 114, 240, 0.1);
          }
          @keyframes mgmtFadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes mgmtRise {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        {/* Top bar — group context */}
        <header
          className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 md:px-8 h-14 border-b backdrop-blur-md"
          style={{
            background: 'rgba(255,255,255,0.88)',
            borderColor: 'rgba(54,73,155,0.12)'
          }}
        >
          <div className="min-w-0">
            <p
              className="text-[11px] font-semibold tracking-[0.14em] uppercase truncate"
              style={{ color: PRIMARY }}
            >
              Lumaris · Management
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className="hidden sm:inline text-[12px] font-medium px-2.5 py-1 rounded-md"
              style={{ background: 'rgba(54,73,155,0.08)', color: PRIMARY }}
            >
              Public Group
            </span>
            <AvatarGroup max={3} size="sm">
              <Avatar>
                <AvatarFallback>LM</AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback>AK</AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback>TH</AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback>+8</AvatarFallback>
              </Avatar>
            </AvatarGroup>
          </div>
        </header>

        <main className="px-5 md:px-8 py-7 md:py-9 max-w-[1080px] mx-auto">
          {/* One composition: brand + title + support + CTA */}
          <div className="mgmt-fade mb-7 md:mb-8">
            <h1
              className="font-medium tracking-[-0.02em] mb-1.5"
              style={{ fontSize: 28, lineHeight: 1.25, color: '#1a1f36' }}
            >
              Projects
            </h1>
            <p className="text-[14px] leading-relaxed max-w-lg" style={{ color: 'rgba(35,35,35,0.62)' }}>
              Create and manage community projects — passes, gifts, and products in one place.
            </p>
          </div>

          <div
            className="mgmt-rise rounded-[14px] border overflow-hidden"
            style={{
              background: 'rgba(255,255,255,0.92)',
              borderColor: 'rgba(54,73,155,0.12)',
              boxShadow: '0 12px 40px rgba(54,73,155,0.06)'
            }}
          >
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 md:px-5 py-4 border-b" style={{ borderColor: 'rgba(54,73,155,0.08)' }}>
              <div className="flex-1 min-w-0">
                <Input
                  placeholder="Search projects or leaders…"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setPage(1)
                  }}
                  leftIcon={<SearchIcon />}
                  size="md"
                />
              </div>
              <Button leftIcon={<PlusIcon />} onClick={openCreate}>
                Create Project
              </Button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-24">
                <LoadingSpinner size={32} message="Loading projects…" initialDelay={0} />
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Project</TableHead>
                        <TableHead>Leaders</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Passes</TableHead>
                        <TableHead>Gifts</TableHead>
                        <TableHead>Products</TableHead>
                        <TableHead className="text-right"> </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pageRows.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7}>
                            <p className="py-10 text-center text-[14px]" style={{ color: 'rgba(35,35,35,0.5)' }}>
                              No projects match “{query}”.
                            </p>
                          </TableCell>
                        </TableRow>
                      ) : (
                        pageRows.map((p) => (
                          <TableRow key={p.id} className="mgmt-row">
                            <TableCell>
                              <div className="min-w-[180px] max-w-[280px]">
                                <p className="text-[14px] font-medium tracking-[-0.01em]">{p.name}</p>
                                <p className="text-[12px] mt-0.5 truncate" style={{ color: 'rgba(35,35,35,0.5)' }}>
                                  {p.intro}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <AvatarGroup max={3} size="sm">
                                {p.leaders.map((l) => (
                                  <Avatar key={l.initials + l.name}>
                                    <AvatarFallback>{l.initials}</AvatarFallback>
                                  </Avatar>
                                ))}
                              </AvatarGroup>
                            </TableCell>
                            <TableCell>
                              <span
                                className={`inline-flex text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-md ${
                                  p.status === 'active' ? 'mgmt-status-active' : 'mgmt-status-draft'
                                }`}
                              >
                                {p.status}
                              </span>
                            </TableCell>
                            <TableCell>{p.passes}</TableCell>
                            <TableCell>{p.gifts}</TableCell>
                            <TableCell>{p.products}</TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm">
                                Edit
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                <div
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 md:px-5 py-3.5 border-t"
                  style={{ borderColor: 'rgba(54,73,155,0.08)' }}
                >
                  <p className="text-[12px]" style={{ color: 'rgba(35,35,35,0.5)' }}>
                    {total} project{total === 1 ? '' : 's'}
                    <span className="mx-1.5" style={{ color: INFO }}>
                      ·
                    </span>
                    <span style={{ color: INFO }}>Management</span>
                  </p>
                  <Pagination
                    total={total}
                    pageSize={PAGE_SIZE}
                    page={safePage}
                    onPageChange={setPage}
                    showInfo={false}
                  />
                </div>
              </>
            )}
          </div>
        </main>

        <LabModal
          open={modalOpen}
          onClose={closeCreate}
          title="Create Project"
          description="Set up a new project for this community group."
          size="lg"
          footer={
            <>
              <Button variant="outline" onClick={step === 0 ? closeCreate : prevStep} disabled={saving}>
                {step === 0 ? 'Cancel' : 'Back'}
              </Button>
              {step < 2 ? (
                <Button
                  onClick={nextStep}
                  disabled={step === 0 && !draftName.trim()}
                >
                  Continue
                </Button>
              ) : (
                <Button onClick={createProject} loading={saving}>
                  Create
                </Button>
              )}
            </>
          }
        >
          <div className="space-y-5">
            <Stepper activeStep={step} size="sm">
              <Step>
                <StepIndicator />
                <StepLabel>
                  <StepTitle>Details</StepTitle>
                  <StepDescription>Name & intro</StepDescription>
                </StepLabel>
              </Step>
              <Step>
                <StepIndicator />
                <StepLabel>
                  <StepTitle>Leader</StepTitle>
                  <StepDescription>Assign owner</StepDescription>
                </StepLabel>
              </Step>
              <Step>
                <StepIndicator />
                <StepLabel>
                  <StepTitle>Review</StepTitle>
                  <StepDescription>Confirm</StepDescription>
                </StepLabel>
              </Step>
            </Stepper>

            {step === 0 && (
              <div className="space-y-3 pt-1">
                <Input
                  label="Project Name"
                  required
                  placeholder="e.g. Ascension 2026"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                />
                <Input
                  label="Introduction"
                  placeholder="Short description for members"
                  value={draftIntro}
                  onChange={(e) => setDraftIntro(e.target.value)}
                />
              </div>
            )}

            {step === 1 && (
              <div className="space-y-3 pt-1">
                <Input
                  label="Group Leader"
                  placeholder="Name of the project lead"
                  value={draftLeader}
                  onChange={(e) => setDraftLeader(e.target.value)}
                  helperText="Shown in the projects table with avatar initials."
                />
              </div>
            )}

            {step === 2 && (
              <div
                className="rounded-xl px-4 py-3.5 space-y-2"
                style={{ background: 'rgba(54,73,155,0.06)' }}
              >
                <p className="text-[13px] font-medium" style={{ color: PRIMARY }}>
                  Ready to create
                </p>
                <p className="text-[14px] font-medium">{draftName || 'Untitled'}</p>
                <p className="text-[13px]" style={{ color: 'rgba(35,35,35,0.62)' }}>
                  {draftIntro || 'No introduction yet'}
                </p>
                <p className="text-[12px]" style={{ color: INFO }}>
                  Leader · {draftLeader.trim() || 'Group Leader (unassigned)'}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: SUCCESS }}>
                  Starts as draft
                </p>
              </div>
            )}
          </div>
        </LabModal>
      </div>
    </ScalablyUIProvider>
  )
}
