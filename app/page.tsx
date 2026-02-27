'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import {
  HiOutlineChartBar,
  HiOutlineDocumentText,
  HiOutlineCurrencyDollar,
  HiOutlineUsers,
  HiOutlineClipboardDocumentList,
  HiOutlineSquares2X2,
  HiOutlineClock,
  HiOutlineClipboard,
  HiOutlineArrowPath,
  HiOutlineBars3,
  HiOutlineXMark,
  HiOutlineExclamationTriangle,
  HiOutlineExclamationCircle,
  HiOutlineInformationCircle,
  HiOutlineCheckCircle,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
  HiOutlineTrash,
} from 'react-icons/hi2'
import { FiKey, FiLoader } from 'react-icons/fi'

// ─── Constants ───────────────────────────────────────────────────────────────

const AGENT_ID = '69a140749271e3cf80faae64'
const HISTORY_KEY = 'adsOptimizerHistory'

// ─── Types ───────────────────────────────────────────────────────────────────

interface PerformanceIssue {
  severity?: string
  metric?: string
  current_value?: string
  benchmark?: string
  diagnosis?: string
  recommendation?: string
}

interface KeywordToAdd {
  keyword?: string
  match_type?: string
  estimated_volume?: string
  competition?: string
  rationale?: string
}

interface NegativeKeyword {
  keyword?: string
  reason?: string
}

interface LongTailVariation {
  keyword?: string
  parent_keyword?: string
  estimated_volume?: string
}

interface AdCopyVariation {
  variation_name?: string
  headlines?: string[]
  descriptions?: string[]
  cta?: string
  psychological_trigger?: string
  target_segment?: string
  rationale?: string
}

interface DeviceAdjustment {
  device?: string
  adjustment_percent?: string
  reasoning?: string
}

interface TimeAdjustment {
  time_period?: string
  adjustment_percent?: string
  reasoning?: string
}

interface BudgetReallocation {
  area?: string
  current_allocation?: string
  recommended_allocation?: string
  reasoning?: string
}

interface CompetitorEntry {
  competitor?: string
  positioning?: string
  strengths?: string
  weaknesses?: string
  key_keywords?: string
}

interface AudienceRecommendations {
  demographics?: string
  interests?: string
  in_market_segments?: string
  custom_intent?: string
  exclusions?: string
}

interface Opportunity {
  opportunity?: string
  expected_impact?: string
  implementation?: string
}

interface ActionPlanItem {
  priority?: number
  action?: string
  category?: string
  expected_impact?: string
  effort?: string
  details?: string
}

interface OptimizationReport {
  campaign_name?: string
  optimization_score?: number
  performance_diagnosis?: {
    overall_health?: string
    issues?: PerformanceIssue[]
  }
  keyword_recommendations?: {
    keywords_to_add?: KeywordToAdd[]
    negative_keywords?: NegativeKeyword[]
    long_tail_variations?: LongTailVariation[]
  }
  ad_copy_variations?: AdCopyVariation[]
  bid_budget_adjustments?: {
    device_adjustments?: DeviceAdjustment[]
    time_adjustments?: TimeAdjustment[]
    budget_reallocation?: BudgetReallocation[]
    bidding_strategy?: string
  }
  competitive_audience_insights?: {
    competitor_analysis?: CompetitorEntry[]
    audience_recommendations?: AudienceRecommendations
    opportunities?: Opportunity[]
  }
  action_plan?: ActionPlanItem[]
}

interface HistoryEntry {
  id: string
  campaignName: string
  date: string
  optimizationScore: number
  report: OptimizationReport
}

interface FormData {
  campaignName: string
  industry: string
  targetUrl: string
  ctr: string
  cpc: string
  conversions: string
  costPerConversion: string
  qualityScore: string
  monthlyBudget: string
  keywords: string
  existingAdCopy: string
  competitorUrls: string
  audienceDescription: string
}

// ─── Sample Data ─────────────────────────────────────────────────────────────

const SAMPLE_FORM: FormData = {
  campaignName: 'Summer Sale - Running Shoes',
  industry: 'Athletic Footwear / E-commerce',
  targetUrl: 'https://example.com/running-shoes',
  ctr: '2.4',
  cpc: '1.85',
  conversions: '142',
  costPerConversion: '28.50',
  qualityScore: '6',
  monthlyBudget: '5000',
  keywords: 'running shoes, best running shoes, buy running shoes online, mens running shoes, womens running shoes, trail running shoes, marathon running shoes',
  existingAdCopy: 'Headline 1: Top Running Shoes - Free Shipping\nHeadline 2: Shop The Best Running Shoes\nDescription: Premium running shoes at great prices. Free returns.',
  competitorUrls: 'https://nike.com, https://adidas.com, https://asics.com',
  audienceDescription: 'Active adults 25-45, fitness enthusiasts, marathon runners, casual joggers',
}

const SAMPLE_REPORT: OptimizationReport = {
  campaign_name: 'Summer Sale - Running Shoes',
  optimization_score: 72,
  performance_diagnosis: {
    overall_health: 'Fair - Several areas need improvement. CTR is below industry average and Quality Score has room for growth. Conversion rate is decent but cost per conversion is higher than target.',
    issues: [
      { severity: 'critical', metric: 'CTR', current_value: '2.4%', benchmark: '4.0%', diagnosis: 'Click-through rate is significantly below the athletic footwear industry average of 4.0%.', recommendation: 'Improve ad relevance with more specific headlines and add sitelink extensions.' },
      { severity: 'warning', metric: 'Quality Score', current_value: '6/10', benchmark: '7-8/10', diagnosis: 'Quality Score indicates moderate ad relevance and landing page experience.', recommendation: 'Align ad copy more closely with keyword intent and optimize landing page load speed.' },
      { severity: 'warning', metric: 'Cost per Conversion', current_value: '$28.50', benchmark: '$22.00', diagnosis: 'Cost per conversion is 30% above the target benchmark for this vertical.', recommendation: 'Implement device and time-of-day bid adjustments to reduce wasteful spend.' },
      { severity: 'info', metric: 'Monthly Budget', current_value: '$5,000', benchmark: 'N/A', diagnosis: 'Budget utilization appears efficient but could be reallocated for better ROI.', recommendation: 'Shift 15% of budget from broad match to exact match high-performers.' },
    ],
  },
  keyword_recommendations: {
    keywords_to_add: [
      { keyword: 'lightweight running shoes', match_type: 'Phrase', estimated_volume: '12,100', competition: 'Medium', rationale: 'Growing search trend with moderate competition and high purchase intent.' },
      { keyword: 'running shoes for flat feet', match_type: 'Exact', estimated_volume: '8,100', competition: 'Low', rationale: 'Niche keyword with strong buyer intent and low competition.' },
      { keyword: 'cushioned running shoes', match_type: 'Phrase', estimated_volume: '14,800', competition: 'Medium', rationale: 'Feature-specific keyword that indicates advanced purchase consideration.' },
      { keyword: 'running shoes sale', match_type: 'Exact', estimated_volume: '22,200', competition: 'High', rationale: 'High volume keyword aligned with campaign promotional angle.' },
    ],
    negative_keywords: [
      { keyword: 'free running shoes', reason: 'Attracts non-buyers looking for giveaways, wastes budget.' },
      { keyword: 'running shoes repair', reason: 'Service intent does not match product sales goal.' },
      { keyword: 'running shoes DIY', reason: 'Irrelevant craft/hobby intent.' },
    ],
    long_tail_variations: [
      { keyword: 'best running shoes for beginners 2024', parent_keyword: 'best running shoes', estimated_volume: '3,600' },
      { keyword: 'comfortable running shoes for long distance', parent_keyword: 'running shoes', estimated_volume: '2,900' },
      { keyword: 'affordable trail running shoes under 100', parent_keyword: 'trail running shoes', estimated_volume: '1,800' },
    ],
  },
  ad_copy_variations: [
    {
      variation_name: 'Urgency & Social Proof',
      headlines: ['Top-Rated Running Shoes - 4.8 Stars', 'Trusted by 50,000+ Runners', 'Summer Sale: Up to 40% Off'],
      descriptions: ['Join thousands of happy runners. Shop our top-rated collection with free shipping and hassle-free returns.', 'Limited time summer sale on premium running shoes. Expert-recommended comfort for every mile.'],
      cta: 'Shop the Sale',
      psychological_trigger: 'Social proof combined with urgency',
      target_segment: 'Value-conscious fitness enthusiasts',
      rationale: 'Combines star ratings and user count for credibility with seasonal urgency to drive immediate action.',
    },
    {
      variation_name: 'Performance Focus',
      headlines: ['Run Faster, Run Further', 'Engineered for Performance', 'Your Best Run Starts Here'],
      descriptions: ['Advanced cushioning technology meets lightweight design. Engineered for serious runners who demand the best.', 'From 5K to marathon - find the perfect running shoe engineered for your stride and goals.'],
      cta: 'Find Your Fit',
      psychological_trigger: 'Aspiration and achievement',
      target_segment: 'Competitive and serious runners',
      rationale: 'Appeals to performance-oriented runners with aspirational language and technical credibility.',
    },
    {
      variation_name: 'Comfort & Value',
      headlines: ['Cloud-Like Comfort, Real Results', 'Premium Shoes, Smart Prices', 'Free Shipping + Easy Returns'],
      descriptions: ['Experience all-day comfort with our ergonomic running shoes. Premium quality without the premium price tag.', 'Risk-free shopping: free shipping, 30-day returns, and price match guarantee on all running shoes.'],
      cta: 'Try Risk-Free',
      psychological_trigger: 'Risk reversal and comfort',
      target_segment: 'Casual joggers and new runners',
      rationale: 'Removes purchase barriers with comfort focus and strong guarantees for hesitant buyers.',
    },
  ],
  bid_budget_adjustments: {
    device_adjustments: [
      { device: 'Mobile', adjustment_percent: '+15%', reasoning: '62% of running shoe searches originate on mobile. Higher bids capture more mobile shoppers.' },
      { device: 'Desktop', adjustment_percent: '0%', reasoning: 'Desktop conversion rate is stable. Maintain current bids.' },
      { device: 'Tablet', adjustment_percent: '-20%', reasoning: 'Tablet traffic shows 40% lower conversion rate. Reduce spend accordingly.' },
    ],
    time_adjustments: [
      { time_period: 'Weekdays 6-9 AM', adjustment_percent: '+25%', reasoning: 'Morning commute browsing shows highest purchase intent for fitness products.' },
      { time_period: 'Weekdays 12-2 PM', adjustment_percent: '+10%', reasoning: 'Lunch break shopping shows moderate conversion uplift.' },
      { time_period: 'Weekdays 11 PM - 5 AM', adjustment_percent: '-40%', reasoning: 'Late night traffic converts poorly. Reduce to minimize wasted spend.' },
      { time_period: 'Weekends 8-11 AM', adjustment_percent: '+20%', reasoning: 'Weekend morning research sessions lead to high-value conversions.' },
    ],
    budget_reallocation: [
      { area: 'Exact Match Keywords', current_allocation: '30%', recommended_allocation: '45%', reasoning: 'Exact match delivers highest ROAS. Increase allocation to capture high-intent traffic.' },
      { area: 'Phrase Match Keywords', current_allocation: '40%', recommended_allocation: '35%', reasoning: 'Slight reduction to fund exact match growth while maintaining discovery.' },
      { area: 'Broad Match Keywords', current_allocation: '30%', recommended_allocation: '20%', reasoning: 'Broad match shows highest CPA. Reduce and funnel savings to better performers.' },
    ],
    bidding_strategy: 'Transition from Manual CPC to Target CPA bidding at $22.00. Allow 2-week learning period before evaluating. Set a maximum CPC cap at $3.50 to prevent spending spikes during the learning phase.',
  },
  competitive_audience_insights: {
    competitor_analysis: [
      { competitor: 'Nike', positioning: 'Premium performance leader', strengths: 'Brand recognition, athlete endorsements, extensive product line', weaknesses: 'Higher price points, less emphasis on value messaging', key_keywords: 'nike running shoes, nike pegasus, nike air zoom' },
      { competitor: 'Adidas', positioning: 'Style meets performance', strengths: 'Strong lifestyle crossover, sustainability messaging, Boost technology', weaknesses: 'Split focus between fashion and performance', key_keywords: 'adidas running shoes, adidas ultraboost, adidas solar' },
      { competitor: 'ASICS', positioning: 'Technical running specialist', strengths: 'Runner-focused R&D, gel cushioning technology, injury prevention', weaknesses: 'Lower brand appeal outside core running community', key_keywords: 'asics gel kayano, asics running shoes, stability running shoes' },
    ],
    audience_recommendations: {
      demographics: 'Primary: Adults 25-45, household income $60K+. Secondary: 18-24 college athletes and fitness beginners.',
      interests: 'Running, marathon training, fitness tracking, health & wellness, outdoor activities, sports nutrition',
      in_market_segments: 'Athletic Shoes, Running & Jogging Equipment, Fitness & Nutrition, Sporting Goods',
      custom_intent: 'Create custom intent audiences based on: "best running shoes 2024", "marathon training plan", "running shoe reviews", "couch to 5k"',
      exclusions: 'Exclude: basketball shoes shoppers, hiking boots seekers, formal footwear browsers, children shoe shoppers',
    },
    opportunities: [
      { opportunity: 'Seasonal Targeting for Marathon Season', expected_impact: 'High - 30% increase in qualified traffic', implementation: 'Launch dedicated ad groups for fall marathon prep keywords in August. Target "marathon training shoes" and "race day shoes" segments.' },
      { opportunity: 'Competitor Conquesting', expected_impact: 'Medium - 15% new customer acquisition', implementation: 'Bid on competitor brand + "alternative" keywords. Position on value, free shipping, and customer satisfaction differentiators.' },
      { opportunity: 'YouTube Pre-Roll for Brand Awareness', expected_impact: 'Medium - 20% lift in branded searches', implementation: 'Create 15-second product highlight videos targeting running and fitness channels.' },
    ],
  },
  action_plan: [
    { priority: 1, action: 'Add negative keywords to eliminate wasted spend', category: 'Keywords', expected_impact: 'High - Save 10-15% of budget', effort: 'Low', details: 'Add "free", "repair", "DIY" as campaign-level negatives immediately. Review search terms report weekly.' },
    { priority: 2, action: 'Implement device bid adjustments', category: 'Bids', expected_impact: 'High - Improve ROAS by 20%', effort: 'Low', details: 'Set mobile +15%, tablet -20%. Monitor for 2 weeks before further adjustments.' },
    { priority: 3, action: 'Launch new ad copy variations', category: 'Ad Copy', expected_impact: 'High - Improve CTR by 25-40%', effort: 'Medium', details: 'Deploy all three ad copy variations in a responsive search ad. Let Google optimize headline combinations.' },
    { priority: 4, action: 'Transition to Target CPA bidding', category: 'Bids', expected_impact: 'High - Reduce CPA by 20%', effort: 'Medium', details: 'Set Target CPA at $22.00 with $3.50 max CPC cap. Allow 2-week learning period.' },
    { priority: 5, action: 'Add high-intent exact match keywords', category: 'Keywords', expected_impact: 'Medium - Increase conversions by 15%', effort: 'Low', details: 'Add "running shoes for flat feet" and "running shoes sale" as exact match with dedicated ad groups.' },
    { priority: 6, action: 'Reallocate budget from broad to exact match', category: 'Budget', expected_impact: 'Medium - Improve overall ROAS', effort: 'Low', details: 'Shift budget allocation to 45% exact, 35% phrase, 20% broad over the next month.' },
    { priority: 7, action: 'Optimize landing page for Quality Score', category: 'Landing Page', expected_impact: 'Medium - QS improvement from 6 to 7-8', effort: 'High', details: 'Improve page load speed, add keyword-relevant content, ensure mobile-first design, add customer reviews.' },
    { priority: 8, action: 'Build custom intent audiences', category: 'Audience', expected_impact: 'Medium - Better targeting precision', effort: 'Medium', details: 'Create audiences from marathon and running shoe review searches. Layer on top of search campaigns.' },
  ],
}

const SAMPLE_HISTORY: HistoryEntry[] = [
  { id: 'sh1', campaignName: 'Summer Sale - Running Shoes', date: new Date(Date.now() - 86400000).toISOString(), optimizationScore: 72, report: SAMPLE_REPORT },
  { id: 'sh2', campaignName: 'Brand Awareness - Yoga Mats', date: new Date(Date.now() - 172800000).toISOString(), optimizationScore: 85, report: { ...SAMPLE_REPORT, campaign_name: 'Brand Awareness - Yoga Mats', optimization_score: 85 } },
  { id: 'sh3', campaignName: 'Holiday Promo - Fitness Trackers', date: new Date(Date.now() - 604800000).toISOString(), optimizationScore: 58, report: { ...SAMPLE_REPORT, campaign_name: 'Holiday Promo - Fitness Trackers', optimization_score: 58 } },
]

// ─── ErrorBoundary ───────────────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[hsl(220,15%,97%)] text-[hsl(220,20%,15%)]">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-[hsl(220,12%,50%)] mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-[hsl(220,75%,50%)] text-white rounded-sm text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Markdown Renderer ──────────────────────────────────────────────────────

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-2 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-2 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-3 mb-1">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm leading-tight">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm leading-tight">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm leading-tight">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ─── Utility Components ──────────────────────────────────────────────────────

function SeverityBadge({ severity }: { severity?: string }) {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical')
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-sm bg-[hsl(0,70%,95%)] text-[hsl(0,70%,40%)] border border-[hsl(0,70%,80%)]">
        <HiOutlineExclamationCircle className="w-3 h-3" /> Critical
      </span>
    )
  if (s === 'warning')
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-sm bg-[hsl(35,80%,95%)] text-[hsl(35,80%,35%)] border border-[hsl(35,80%,80%)]">
        <HiOutlineExclamationTriangle className="w-3 h-3" /> Warning
      </span>
    )
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-sm bg-[hsl(220,75%,95%)] text-[hsl(220,75%,40%)] border border-[hsl(220,75%,80%)]">
      <HiOutlineInformationCircle className="w-3 h-3" /> Info
    </span>
  )
}

function CompetitionBadge({ level }: { level?: string }) {
  const l = (level ?? '').toLowerCase()
  if (l === 'high')
    return <span className="px-2 py-0.5 text-xs font-medium rounded-sm bg-[hsl(0,70%,95%)] text-[hsl(0,70%,40%)] border border-[hsl(0,70%,80%)]">High</span>
  if (l === 'medium')
    return <span className="px-2 py-0.5 text-xs font-medium rounded-sm bg-[hsl(35,80%,95%)] text-[hsl(35,80%,35%)] border border-[hsl(35,80%,80%)]">Medium</span>
  return <span className="px-2 py-0.5 text-xs font-medium rounded-sm bg-[hsl(160,65%,92%)] text-[hsl(160,65%,30%)] border border-[hsl(160,65%,75%)]">Low</span>
}

function ScoreBadge({ score }: { score?: number }) {
  const s = score ?? 0
  let colorClasses = 'bg-[hsl(0,70%,95%)] text-[hsl(0,70%,40%)] border-[hsl(0,70%,80%)]'
  if (s >= 80) colorClasses = 'bg-[hsl(160,65%,92%)] text-[hsl(160,65%,30%)] border-[hsl(160,65%,75%)]'
  else if (s >= 50) colorClasses = 'bg-[hsl(35,80%,95%)] text-[hsl(35,80%,35%)] border-[hsl(35,80%,80%)]'
  return (
    <span className={`inline-flex items-center px-3 py-1 text-sm font-semibold rounded-sm border ${colorClasses}`}>
      {s}/100
    </span>
  )
}

function ImpactBadge({ impact }: { impact?: string }) {
  const i = (impact ?? '').toLowerCase()
  if (i.includes('high'))
    return <span className="px-2 py-0.5 text-xs font-medium rounded-sm bg-[hsl(160,65%,92%)] text-[hsl(160,65%,30%)]">High Impact</span>
  if (i.includes('medium'))
    return <span className="px-2 py-0.5 text-xs font-medium rounded-sm bg-[hsl(220,75%,95%)] text-[hsl(220,75%,40%)]">Medium Impact</span>
  return <span className="px-2 py-0.5 text-xs font-medium rounded-sm bg-[hsl(220,10%,90%)] text-[hsl(220,12%,50%)]">Low Impact</span>
}

function EffortBadge({ effort }: { effort?: string }) {
  const e = (effort ?? '').toLowerCase()
  if (e.includes('high'))
    return <span className="px-2 py-0.5 text-xs font-medium rounded-sm bg-[hsl(0,70%,95%)] text-[hsl(0,70%,40%)]">High Effort</span>
  if (e.includes('medium'))
    return <span className="px-2 py-0.5 text-xs font-medium rounded-sm bg-[hsl(35,80%,95%)] text-[hsl(35,80%,35%)]">Medium Effort</span>
  return <span className="px-2 py-0.5 text-xs font-medium rounded-sm bg-[hsl(160,65%,92%)] text-[hsl(160,65%,30%)]">Low Effort</span>
}

// ─── Tab Definitions ─────────────────────────────────────────────────────────

const TABS = [
  { label: 'Performance', icon: HiOutlineChartBar },
  { label: 'Keywords', icon: FiKey },
  { label: 'Ad Copy', icon: HiOutlineDocumentText },
  { label: 'Bids & Budget', icon: HiOutlineCurrencyDollar },
  { label: 'Competitors', icon: HiOutlineUsers },
  { label: 'Action Plan', icon: HiOutlineClipboardDocumentList },
]

// ─── Sidebar ─────────────────────────────────────────────────────────────────

function Sidebar({
  currentView,
  setCurrentView,
  sidebarOpen,
  setSidebarOpen,
}: {
  currentView: string
  setCurrentView: (v: 'dashboard' | 'results' | 'history') => void
  sidebarOpen: boolean
  setSidebarOpen: (v: boolean) => void
}) {
  const navItems = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: HiOutlineSquares2X2 },
    { key: 'history' as const, label: 'History', icon: HiOutlineClock },
  ]

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-56 bg-[hsl(220,14%,95%)] border-r border-[hsl(220,14%,90%)] flex flex-col transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-3 py-3 border-b border-[hsl(220,14%,90%)]">
          <h1 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight tracking-normal">Google Ads Optimizer</h1>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 rounded-sm hover:bg-[hsl(220,10%,90%)]">
            <HiOutlineXMark className="w-4 h-4" />
          </button>
        </div>
        <nav className="flex-1 px-2 py-2 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentView === item.key || (currentView === 'results' && item.key === 'dashboard')
            return (
              <button
                key={item.key}
                onClick={() => {
                  setCurrentView(item.key)
                  setSidebarOpen(false)
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-sm transition-colors ${isActive ? 'bg-[hsl(220,75%,50%)] text-white' : 'text-[hsl(220,20%,15%)] hover:bg-[hsl(220,10%,90%)]'}`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            )
          })}
        </nav>
        <div className="px-3 py-3 border-t border-[hsl(220,14%,90%)]">
          <div className="text-xs text-[hsl(220,12%,50%)] leading-tight">
            <p className="font-medium text-[hsl(220,20%,15%)]">Ads Optimization Manager</p>
            <p className="mt-0.5">Powered by AI Agent</p>
            <p className="mt-0.5 font-mono text-[10px] opacity-60">{AGENT_ID}</p>
          </div>
        </div>
      </aside>
    </>
  )
}

// ─── Dashboard View (Input Form) ────────────────────────────────────────────

function DashboardView({
  formData,
  setFormData,
  onOptimize,
  loading,
  error,
}: {
  formData: FormData
  setFormData: React.Dispatch<React.SetStateAction<FormData>>
  onOptimize: () => void
  loading: boolean
  error: string | null
}) {
  const [showAdCopy, setShowAdCopy] = useState(false)
  const [showCompetitor, setShowCompetitor] = useState(false)
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  const validate = useCallback(() => {
    const errors: Record<string, string> = {}
    if (!formData.campaignName.trim()) errors.campaignName = 'Campaign name is required'
    if (!formData.industry.trim()) errors.industry = 'Industry is required'
    if (!formData.targetUrl.trim()) errors.targetUrl = 'Target URL is required'
    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }, [formData.campaignName, formData.industry, formData.targetUrl])

  const handleSubmit = () => {
    if (validate()) {
      onOptimize()
    }
  }

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (validationErrors[field]) {
      setValidationErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const inputCls = 'w-full px-2 py-1.5 text-sm border border-[hsl(220,12%,82%)] rounded-sm bg-white text-[hsl(220,20%,15%)] placeholder:text-[hsl(220,12%,65%)] focus:outline-none focus:ring-1 focus:ring-[hsl(220,75%,50%)]'

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-[hsl(220,20%,15%)] leading-tight">Campaign Optimization</h2>
        <p className="text-sm text-[hsl(220,12%,50%)] mt-0.5 leading-tight">Enter your campaign details to receive a comprehensive optimization report.</p>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 bg-[hsl(0,70%,95%)] border border-[hsl(0,70%,80%)] rounded-sm">
          <HiOutlineExclamationCircle className="w-4 h-4 text-[hsl(0,70%,50%)] mt-0.5 flex-shrink-0" />
          <p className="text-sm text-[hsl(0,70%,40%)]">{error}</p>
        </div>
      )}

      {/* Campaign Details */}
      <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-3">
        <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] mb-2 leading-tight">Campaign Details</h3>
        <div className="space-y-2">
          <div>
            <label className="block text-xs font-medium text-[hsl(220,20%,15%)] mb-0.5">Campaign Name *</label>
            <input
              type="text"
              placeholder="e.g., Summer Sale - Running Shoes"
              value={formData.campaignName}
              onChange={(e) => updateField('campaignName', e.target.value)}
              className={inputCls}
            />
            {validationErrors.campaignName && <p className="text-xs text-[hsl(0,70%,50%)] mt-0.5">{validationErrors.campaignName}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-[hsl(220,20%,15%)] mb-0.5">Industry / Niche *</label>
            <input
              type="text"
              placeholder="e.g., Athletic Footwear / E-commerce"
              value={formData.industry}
              onChange={(e) => updateField('industry', e.target.value)}
              className={inputCls}
            />
            {validationErrors.industry && <p className="text-xs text-[hsl(0,70%,50%)] mt-0.5">{validationErrors.industry}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-[hsl(220,20%,15%)] mb-0.5">Target URL *</label>
            <input
              type="url"
              placeholder="https://example.com/landing-page"
              value={formData.targetUrl}
              onChange={(e) => updateField('targetUrl', e.target.value)}
              className={inputCls}
            />
            {validationErrors.targetUrl && <p className="text-xs text-[hsl(0,70%,50%)] mt-0.5">{validationErrors.targetUrl}</p>}
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-3">
        <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] mb-2 leading-tight">Performance Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {([
            { key: 'ctr' as const, label: 'CTR (%)', placeholder: '2.4' },
            { key: 'cpc' as const, label: 'CPC ($)', placeholder: '1.85' },
            { key: 'conversions' as const, label: 'Conversions', placeholder: '142' },
            { key: 'costPerConversion' as const, label: 'Cost/Conv ($)', placeholder: '28.50' },
            { key: 'qualityScore' as const, label: 'Quality Score (1-10)', placeholder: '6' },
            { key: 'monthlyBudget' as const, label: 'Monthly Budget ($)', placeholder: '5000' },
          ] as const).map((field) => (
            <div key={field.key}>
              <label className="block text-xs font-medium text-[hsl(220,20%,15%)] mb-0.5">{field.label}</label>
              <input
                type="number"
                step="any"
                placeholder={field.placeholder}
                value={formData[field.key]}
                onChange={(e) => updateField(field.key, e.target.value)}
                className={inputCls}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Keywords */}
      <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-3">
        <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] mb-2 leading-tight">Current Keywords</h3>
        <textarea
          placeholder="Enter your current keywords, separated by commas or new lines..."
          value={formData.keywords}
          onChange={(e) => updateField('keywords', e.target.value)}
          rows={4}
          className={`${inputCls} resize-none`}
        />
      </div>

      {/* Ad Copy (Collapsible) */}
      <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm">
        <button
          onClick={() => setShowAdCopy(!showAdCopy)}
          className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold text-[hsl(220,20%,15%)] hover:bg-[hsl(220,10%,96%)] transition-colors"
        >
          <span>Existing Ad Copy (Optional)</span>
          {showAdCopy ? <HiOutlineChevronUp className="w-4 h-4" /> : <HiOutlineChevronDown className="w-4 h-4" />}
        </button>
        {showAdCopy && (
          <div className="px-3 pb-3">
            <textarea
              placeholder="Paste your existing headlines and descriptions..."
              value={formData.existingAdCopy}
              onChange={(e) => updateField('existingAdCopy', e.target.value)}
              rows={4}
              className={`${inputCls} resize-none`}
            />
          </div>
        )}
      </div>

      {/* Competitor & Audience (Collapsible) */}
      <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm">
        <button
          onClick={() => setShowCompetitor(!showCompetitor)}
          className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold text-[hsl(220,20%,15%)] hover:bg-[hsl(220,10%,96%)] transition-colors"
        >
          <span>Competitor & Audience Info (Optional)</span>
          {showCompetitor ? <HiOutlineChevronUp className="w-4 h-4" /> : <HiOutlineChevronDown className="w-4 h-4" />}
        </button>
        {showCompetitor && (
          <div className="px-3 pb-3 space-y-2">
            <div>
              <label className="block text-xs font-medium text-[hsl(220,20%,15%)] mb-0.5">Competitor URLs</label>
              <input
                type="text"
                placeholder="e.g., https://competitor1.com, https://competitor2.com"
                value={formData.competitorUrls}
                onChange={(e) => updateField('competitorUrls', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[hsl(220,20%,15%)] mb-0.5">Target Audience Description</label>
              <textarea
                placeholder="Describe your target audience demographics, interests, behaviors..."
                value={formData.audienceDescription}
                onChange={(e) => updateField('audienceDescription', e.target.value)}
                rows={3}
                className={`${inputCls} resize-none`}
              />
            </div>
          </div>
        )}
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-white bg-[hsl(220,75%,50%)] rounded-sm hover:bg-[hsl(220,75%,45%)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? (
          <>
            <FiLoader className="w-4 h-4 animate-spin" />
            Analyzing your campaign...
          </>
        ) : (
          <>
            <HiOutlineChartBar className="w-4 h-4" />
            Optimize Campaign
          </>
        )}
      </button>
    </div>
  )
}

// ─── Loading Overlay ─────────────────────────────────────────────────────────

function LoadingOverlay() {
  return (
    <div className="max-w-2xl mx-auto mt-12">
      <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-6 text-center">
        <FiLoader className="w-8 h-8 animate-spin text-[hsl(220,75%,50%)] mx-auto mb-3" />
        <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] mb-1">Analyzing your campaign</h3>
        <p className="text-xs text-[hsl(220,12%,50%)]">Our AI agents are diagnosing performance, researching keywords, crafting ad copy, and building your optimization plan. This may take a moment.</p>
        <div className="mt-4 space-y-2">
          {['Performance Diagnosis', 'Keyword Research', 'Ad Copy Generation', 'Bid & Budget Analysis', 'Competitive Intelligence', 'Action Plan'].map((step, idx) => (
            <div key={step} className="flex items-center gap-2 text-xs text-[hsl(220,12%,50%)]">
              <div className="w-4 h-4 rounded-full bg-[hsl(220,10%,90%)] animate-pulse" style={{ animationDelay: `${idx * 150}ms` }} />
              {step}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Performance Tab ─────────────────────────────────────────────────────────

function PerformanceTab({ report }: { report: OptimizationReport }) {
  const diagnosis = report?.performance_diagnosis
  const issues = Array.isArray(diagnosis?.issues) ? diagnosis.issues : []

  return (
    <div className="space-y-3">
      {diagnosis?.overall_health && (
        <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-3">
          <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] mb-1 leading-tight">Overall Health</h3>
          <div className="text-sm text-[hsl(220,12%,50%)] leading-tight">{renderMarkdown(diagnosis.overall_health)}</div>
        </div>
      )}
      {issues.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight">Issues Found ({issues.length})</h3>
          {issues.map((issue, i) => (
            <div key={i} className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-3">
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={issue?.severity} />
                  <span className="text-sm font-medium text-[hsl(220,20%,15%)]">{issue?.metric ?? 'Unknown Metric'}</span>
                </div>
                <div className="text-right text-xs text-[hsl(220,12%,50%)] flex-shrink-0">
                  <span>{issue?.current_value ?? '-'}</span>
                  {issue?.benchmark && <span className="ml-1 opacity-70">/ {issue.benchmark}</span>}
                </div>
              </div>
              {issue?.diagnosis && <p className="text-xs text-[hsl(220,12%,50%)] mb-1 leading-tight">{issue.diagnosis}</p>}
              {issue?.recommendation && (
                <div className="flex items-start gap-1.5 mt-1.5 pt-1.5 border-t border-[hsl(220,15%,92%)]">
                  <HiOutlineCheckCircle className="w-3.5 h-3.5 text-[hsl(160,65%,40%)] mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-[hsl(160,65%,30%)] leading-tight">{issue.recommendation}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {issues.length === 0 && !diagnosis?.overall_health && (
        <div className="text-center py-8 text-sm text-[hsl(220,12%,50%)]">No performance data available.</div>
      )}
    </div>
  )
}

// ─── Keywords Tab ────────────────────────────────────────────────────────────

function KeywordsTab({
  report,
  copyToClipboard,
  copiedIndex,
}: {
  report: OptimizationReport
  copyToClipboard: (text: string, id: string) => void
  copiedIndex: string | null
}) {
  const kw = report?.keyword_recommendations
  const toAdd = Array.isArray(kw?.keywords_to_add) ? kw.keywords_to_add : []
  const negatives = Array.isArray(kw?.negative_keywords) ? kw.negative_keywords : []
  const longTail = Array.isArray(kw?.long_tail_variations) ? kw.long_tail_variations : []

  const copyAllKeywords = (keywords: string[], id: string) => {
    copyToClipboard(keywords.join('\n'), id)
  }

  return (
    <div className="space-y-3">
      {toAdd.length > 0 && (
        <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm">
          <div className="flex items-center justify-between px-3 py-2 border-b border-[hsl(220,15%,88%)]">
            <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight">Keywords to Add ({toAdd.length})</h3>
            <button
              onClick={() => copyAllKeywords(toAdd.map((k) => k?.keyword ?? '').filter(Boolean), 'all-add')}
              className="flex items-center gap-1 text-xs text-[hsl(220,75%,50%)] hover:underline"
            >
              <HiOutlineClipboard className="w-3 h-3" />
              {copiedIndex === 'all-add' ? 'Copied!' : 'Copy All'}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[hsl(220,10%,96%)]">
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Keyword</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Match</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Volume</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Competition</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)] hidden md:table-cell">Rationale</th>
                </tr>
              </thead>
              <tbody>
                {toAdd.map((kwItem, i) => (
                  <tr key={i} className="border-t border-[hsl(220,15%,92%)]">
                    <td className="px-3 py-1.5 font-medium text-[hsl(220,20%,15%)]">{kwItem?.keyword ?? '-'}</td>
                    <td className="px-3 py-1.5 text-[hsl(220,12%,50%)]">{kwItem?.match_type ?? '-'}</td>
                    <td className="px-3 py-1.5 text-[hsl(220,12%,50%)]">{kwItem?.estimated_volume ?? '-'}</td>
                    <td className="px-3 py-1.5"><CompetitionBadge level={kwItem?.competition} /></td>
                    <td className="px-3 py-1.5 text-[hsl(220,12%,50%)] max-w-[200px] hidden md:table-cell">{kwItem?.rationale ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {negatives.length > 0 && (
        <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm">
          <div className="flex items-center justify-between px-3 py-2 border-b border-[hsl(220,15%,88%)]">
            <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight">Negative Keywords ({negatives.length})</h3>
            <button
              onClick={() => copyAllKeywords(negatives.map((k) => k?.keyword ?? '').filter(Boolean), 'all-neg')}
              className="flex items-center gap-1 text-xs text-[hsl(220,75%,50%)] hover:underline"
            >
              <HiOutlineClipboard className="w-3 h-3" />
              {copiedIndex === 'all-neg' ? 'Copied!' : 'Copy All'}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[hsl(220,10%,96%)]">
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Keyword</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Reason</th>
                </tr>
              </thead>
              <tbody>
                {negatives.map((kwItem, i) => (
                  <tr key={i} className="border-t border-[hsl(220,15%,92%)]">
                    <td className="px-3 py-1.5 font-medium text-[hsl(0,70%,50%)]">{kwItem?.keyword ?? '-'}</td>
                    <td className="px-3 py-1.5 text-[hsl(220,12%,50%)]">{kwItem?.reason ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {longTail.length > 0 && (
        <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm">
          <div className="flex items-center justify-between px-3 py-2 border-b border-[hsl(220,15%,88%)]">
            <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight">Long-Tail Variations ({longTail.length})</h3>
            <button
              onClick={() => copyAllKeywords(longTail.map((k) => k?.keyword ?? '').filter(Boolean), 'all-lt')}
              className="flex items-center gap-1 text-xs text-[hsl(220,75%,50%)] hover:underline"
            >
              <HiOutlineClipboard className="w-3 h-3" />
              {copiedIndex === 'all-lt' ? 'Copied!' : 'Copy All'}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[hsl(220,10%,96%)]">
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Keyword</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Parent Keyword</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Est. Volume</th>
                </tr>
              </thead>
              <tbody>
                {longTail.map((kwItem, i) => (
                  <tr key={i} className="border-t border-[hsl(220,15%,92%)]">
                    <td className="px-3 py-1.5 font-medium text-[hsl(220,20%,15%)]">{kwItem?.keyword ?? '-'}</td>
                    <td className="px-3 py-1.5 text-[hsl(220,12%,50%)]">{kwItem?.parent_keyword ?? '-'}</td>
                    <td className="px-3 py-1.5 text-[hsl(220,12%,50%)]">{kwItem?.estimated_volume ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {toAdd.length === 0 && negatives.length === 0 && longTail.length === 0 && (
        <div className="text-center py-8 text-sm text-[hsl(220,12%,50%)]">No keyword recommendations available.</div>
      )}
    </div>
  )
}

// ─── Ad Copy Tab ─────────────────────────────────────────────────────────────

function AdCopyTab({
  report,
  copyToClipboard,
  copiedIndex,
}: {
  report: OptimizationReport
  copyToClipboard: (text: string, id: string) => void
  copiedIndex: string | null
}) {
  const variations = Array.isArray(report?.ad_copy_variations) ? report.ad_copy_variations : []

  if (variations.length === 0) {
    return <div className="text-center py-8 text-sm text-[hsl(220,12%,50%)]">No ad copy variations available.</div>
  }

  return (
    <div className="space-y-3">
      {variations.map((variation, vi) => {
        const headlines = Array.isArray(variation?.headlines) ? variation.headlines : []
        const descriptions = Array.isArray(variation?.descriptions) ? variation.descriptions : []
        const allCopyText = [
          ...headlines.map((h, i) => `Headline ${i + 1}: ${h}`),
          ...descriptions.map((d, i) => `Description ${i + 1}: ${d}`),
          variation?.cta ? `CTA: ${variation.cta}` : '',
        ].filter(Boolean).join('\n')

        return (
          <div key={vi} className="bg-white border border-[hsl(220,15%,88%)] rounded-sm">
            <div className="flex items-start justify-between px-3 py-2 border-b border-[hsl(220,15%,88%)]">
              <div>
                <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight">{variation?.variation_name ?? `Variation ${vi + 1}`}</h3>
                {variation?.target_segment && <p className="text-[10px] text-[hsl(220,12%,50%)] mt-0.5">Target: {variation.target_segment}</p>}
              </div>
              <button
                onClick={() => copyToClipboard(allCopyText, `ad-${vi}`)}
                className="flex items-center gap-1 text-xs text-[hsl(220,75%,50%)] hover:underline flex-shrink-0"
              >
                <HiOutlineClipboard className="w-3 h-3" />
                {copiedIndex === `ad-${vi}` ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <div className="p-3 space-y-2">
              {/* Ad Preview */}
              <div className="border border-[hsl(220,15%,88%)] rounded-sm p-2 bg-[hsl(220,15%,97%)]">
                <p className="text-[10px] text-[hsl(220,12%,50%)] mb-1 uppercase tracking-wide font-medium">Ad Preview</p>
                <p className="text-xs text-[hsl(160,65%,35%)] mb-0.5">Ad - example.com</p>
                <p className="text-sm font-medium text-[hsl(220,75%,45%)]">
                  {headlines.map((h, hi) => (
                    <React.Fragment key={hi}>
                      {h}{hi < headlines.length - 1 ? ' | ' : ''}
                    </React.Fragment>
                  ))}
                </p>
                {descriptions.map((d, di) => (
                  <p key={di} className="text-xs text-[hsl(220,20%,25%)] mt-0.5 leading-tight">{d}</p>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                {variation?.cta && (
                  <div>
                    <span className="font-medium text-[hsl(220,12%,50%)]">CTA: </span>
                    <span className="text-[hsl(220,20%,15%)]">{variation.cta}</span>
                  </div>
                )}
                {variation?.psychological_trigger && (
                  <div>
                    <span className="font-medium text-[hsl(220,12%,50%)]">Trigger: </span>
                    <span className="text-[hsl(220,20%,15%)]">{variation.psychological_trigger}</span>
                  </div>
                )}
              </div>
              {variation?.rationale && (
                <p className="text-xs text-[hsl(220,12%,50%)] leading-tight border-t border-[hsl(220,15%,92%)] pt-1.5">{variation.rationale}</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Bids & Budget Tab ───────────────────────────────────────────────────────

function BidsBudgetTab({ report }: { report: OptimizationReport }) {
  const bba = report?.bid_budget_adjustments
  const deviceAdj = Array.isArray(bba?.device_adjustments) ? bba.device_adjustments : []
  const timeAdj = Array.isArray(bba?.time_adjustments) ? bba.time_adjustments : []
  const budgetRealloc = Array.isArray(bba?.budget_reallocation) ? bba.budget_reallocation : []

  const adjColor = (val?: string) => {
    const v = val ?? ''
    if (v.startsWith('+')) return 'text-[hsl(160,65%,40%)]'
    if (v.startsWith('-')) return 'text-[hsl(0,70%,50%)]'
    return 'text-[hsl(220,12%,50%)]'
  }

  return (
    <div className="space-y-3">
      {deviceAdj.length > 0 && (
        <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm">
          <div className="px-3 py-2 border-b border-[hsl(220,15%,88%)]">
            <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight">Device Bid Adjustments</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[hsl(220,10%,96%)]">
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Device</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Adjustment</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Reasoning</th>
                </tr>
              </thead>
              <tbody>
                {deviceAdj.map((adj, i) => (
                  <tr key={i} className="border-t border-[hsl(220,15%,92%)]">
                    <td className="px-3 py-1.5 font-medium text-[hsl(220,20%,15%)]">{adj?.device ?? '-'}</td>
                    <td className="px-3 py-1.5"><span className={`font-medium ${adjColor(adj?.adjustment_percent)}`}>{adj?.adjustment_percent ?? '-'}</span></td>
                    <td className="px-3 py-1.5 text-[hsl(220,12%,50%)] max-w-[300px]">{adj?.reasoning ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {timeAdj.length > 0 && (
        <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm">
          <div className="px-3 py-2 border-b border-[hsl(220,15%,88%)]">
            <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight">Time-of-Day Adjustments</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[hsl(220,10%,96%)]">
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Time Period</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Adjustment</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Reasoning</th>
                </tr>
              </thead>
              <tbody>
                {timeAdj.map((adj, i) => (
                  <tr key={i} className="border-t border-[hsl(220,15%,92%)]">
                    <td className="px-3 py-1.5 font-medium text-[hsl(220,20%,15%)] whitespace-nowrap">{adj?.time_period ?? '-'}</td>
                    <td className="px-3 py-1.5"><span className={`font-medium ${adjColor(adj?.adjustment_percent)}`}>{adj?.adjustment_percent ?? '-'}</span></td>
                    <td className="px-3 py-1.5 text-[hsl(220,12%,50%)] max-w-[300px]">{adj?.reasoning ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {budgetRealloc.length > 0 && (
        <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm">
          <div className="px-3 py-2 border-b border-[hsl(220,15%,88%)]">
            <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight">Budget Reallocation</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[hsl(220,10%,96%)]">
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Area</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Current</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)]">Recommended</th>
                  <th className="text-left px-3 py-1.5 font-medium text-[hsl(220,12%,50%)] hidden md:table-cell">Reasoning</th>
                </tr>
              </thead>
              <tbody>
                {budgetRealloc.map((br, i) => (
                  <tr key={i} className="border-t border-[hsl(220,15%,92%)]">
                    <td className="px-3 py-1.5 font-medium text-[hsl(220,20%,15%)]">{br?.area ?? '-'}</td>
                    <td className="px-3 py-1.5 text-[hsl(220,12%,50%)]">{br?.current_allocation ?? '-'}</td>
                    <td className="px-3 py-1.5 font-medium text-[hsl(220,75%,50%)]">{br?.recommended_allocation ?? '-'}</td>
                    <td className="px-3 py-1.5 text-[hsl(220,12%,50%)] max-w-[300px] hidden md:table-cell">{br?.reasoning ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {bba?.bidding_strategy && (
        <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-3">
          <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] mb-1 leading-tight">Recommended Bidding Strategy</h3>
          <div className="text-sm text-[hsl(220,12%,50%)] leading-tight">{renderMarkdown(bba.bidding_strategy)}</div>
        </div>
      )}

      {deviceAdj.length === 0 && timeAdj.length === 0 && budgetRealloc.length === 0 && !bba?.bidding_strategy && (
        <div className="text-center py-8 text-sm text-[hsl(220,12%,50%)]">No bid or budget recommendations available.</div>
      )}
    </div>
  )
}

// ─── Competitors & Audience Tab ──────────────────────────────────────────────

function CompetitorsTab({ report }: { report: OptimizationReport }) {
  const cai = report?.competitive_audience_insights
  const competitors = Array.isArray(cai?.competitor_analysis) ? cai.competitor_analysis : []
  const audience = cai?.audience_recommendations
  const opportunities = Array.isArray(cai?.opportunities) ? cai.opportunities : []

  return (
    <div className="space-y-3">
      {competitors.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight">Competitor Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {competitors.map((comp, i) => (
              <div key={i} className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-3">
                <h4 className="text-sm font-semibold text-[hsl(220,20%,15%)] mb-0.5">{comp?.competitor ?? 'Unknown'}</h4>
                {comp?.positioning && <p className="text-xs text-[hsl(220,75%,50%)] mb-1.5 font-medium">{comp.positioning}</p>}
                <div className="space-y-1 text-xs">
                  {comp?.strengths && (
                    <div><span className="font-medium text-[hsl(160,65%,40%)]">Strengths: </span><span className="text-[hsl(220,12%,50%)]">{comp.strengths}</span></div>
                  )}
                  {comp?.weaknesses && (
                    <div><span className="font-medium text-[hsl(0,70%,50%)]">Weaknesses: </span><span className="text-[hsl(220,12%,50%)]">{comp.weaknesses}</span></div>
                  )}
                  {comp?.key_keywords && (
                    <div><span className="font-medium text-[hsl(220,12%,50%)]">Keywords: </span><span className="text-[hsl(220,12%,50%)] italic">{comp.key_keywords}</span></div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {audience && (
        <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-3">
          <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] mb-2 leading-tight">Audience Targeting</h3>
          <div className="space-y-2 text-xs">
            {([
              { key: 'demographics' as const, label: 'Demographics' },
              { key: 'interests' as const, label: 'Interests' },
              { key: 'in_market_segments' as const, label: 'In-Market Segments' },
              { key: 'custom_intent' as const, label: 'Custom Intent' },
              { key: 'exclusions' as const, label: 'Exclusions' },
            ] as const).map(({ key, label }) =>
              audience?.[key] ? (
                <div key={key} className="border-b border-[hsl(220,15%,92%)] pb-1.5 last:border-0 last:pb-0">
                  <span className="font-medium text-[hsl(220,20%,15%)]">{label}: </span>
                  <span className="text-[hsl(220,12%,50%)]">{audience[key]}</span>
                </div>
              ) : null
            )}
          </div>
        </div>
      )}

      {opportunities.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight">Opportunities</h3>
          {opportunities.map((opp, i) => (
            <div key={i} className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-3">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h4 className="text-sm font-medium text-[hsl(220,20%,15%)]">{opp?.opportunity ?? 'Opportunity'}</h4>
                <ImpactBadge impact={opp?.expected_impact} />
              </div>
              {opp?.expected_impact && <p className="text-xs text-[hsl(220,12%,50%)] mb-1">{opp.expected_impact}</p>}
              {opp?.implementation && (
                <div className="text-xs text-[hsl(220,12%,50%)] border-t border-[hsl(220,15%,92%)] pt-1.5 mt-1.5 leading-tight">{renderMarkdown(opp.implementation)}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {competitors.length === 0 && !audience && opportunities.length === 0 && (
        <div className="text-center py-8 text-sm text-[hsl(220,12%,50%)]">No competitive or audience insights available.</div>
      )}
    </div>
  )
}

// ─── Action Plan Tab ─────────────────────────────────────────────────────────

function ActionPlanTab({ report }: { report: OptimizationReport }) {
  const items = Array.isArray(report?.action_plan) ? report.action_plan : []

  if (items.length === 0) {
    return <div className="text-center py-8 text-sm text-[hsl(220,12%,50%)]">No action plan available.</div>
  }

  const sorted = [...items].sort((a, b) => (a?.priority ?? 99) - (b?.priority ?? 99))

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight">Prioritized Action Plan ({sorted.length} items)</h3>
      {sorted.map((item, i) => (
        <div key={i} className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-3">
          <div className="flex items-start gap-2">
            <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-[hsl(220,75%,50%)] text-white text-xs font-semibold">
              {item?.priority ?? i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-[hsl(220,20%,15%)] leading-tight mb-1">{item?.action ?? 'Action'}</h4>
              <div className="flex flex-wrap gap-1.5 mb-1">
                {item?.category && (
                  <span className="px-2 py-0.5 text-[10px] font-medium rounded-sm bg-[hsl(280,55%,95%)] text-[hsl(280,55%,40%)]">{item.category}</span>
                )}
                <ImpactBadge impact={item?.expected_impact} />
                <EffortBadge effort={item?.effort} />
              </div>
              {item?.expected_impact && (
                <p className="text-xs text-[hsl(220,12%,50%)] mb-0.5">{item.expected_impact}</p>
              )}
              {item?.details && (
                <p className="text-xs text-[hsl(220,12%,50%)] leading-tight mt-1 border-t border-[hsl(220,15%,92%)] pt-1.5">{item.details}</p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Results View ────────────────────────────────────────────────────────────

function ResultsView({
  report,
  activeTab,
  setActiveTab,
  onNewAnalysis,
}: {
  report: OptimizationReport
  activeTab: number
  setActiveTab: (t: number) => void
  onNewAnalysis: () => void
}) {
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null)

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(id)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-[hsl(220,20%,15%)] leading-tight">{report?.campaign_name ?? 'Optimization Report'}</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-[hsl(220,12%,50%)]">Optimization Score:</span>
            <ScoreBadge score={report?.optimization_score} />
          </div>
        </div>
        <button
          onClick={onNewAnalysis}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[hsl(220,75%,50%)] border border-[hsl(220,75%,50%)] rounded-sm hover:bg-[hsl(220,75%,95%)] transition-colors"
        >
          <HiOutlineArrowPath className="w-3.5 h-3.5" />
          New Analysis
        </button>
      </div>

      {/* Tab Bar */}
      <div className="overflow-x-auto -mx-3 px-3">
        <div className="flex border-b border-[hsl(220,15%,88%)] min-w-max">
          {TABS.map((tab, i) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.label}
                onClick={() => setActiveTab(i)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === i ? 'border-[hsl(220,75%,50%)] text-[hsl(220,75%,50%)]' : 'border-transparent text-[hsl(220,12%,50%)] hover:text-[hsl(220,20%,15%)]'}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-[300px]">
        {activeTab === 0 && <PerformanceTab report={report} />}
        {activeTab === 1 && <KeywordsTab report={report} copyToClipboard={copyToClipboard} copiedIndex={copiedIndex} />}
        {activeTab === 2 && <AdCopyTab report={report} copyToClipboard={copyToClipboard} copiedIndex={copiedIndex} />}
        {activeTab === 3 && <BidsBudgetTab report={report} />}
        {activeTab === 4 && <CompetitorsTab report={report} />}
        {activeTab === 5 && <ActionPlanTab report={report} />}
      </div>
    </div>
  )
}

// ─── History View ────────────────────────────────────────────────────────────

function HistoryView({
  history,
  onViewReport,
  onDelete,
}: {
  history: HistoryEntry[]
  onViewReport: (entry: HistoryEntry) => void
  onDelete: (id: string) => void
}) {
  const [formattedDates, setFormattedDates] = useState<Record<string, string>>({})

  useEffect(() => {
    const dates: Record<string, string> = {}
    history.forEach((entry) => {
      try {
        const d = new Date(entry.date)
        dates[entry.id] = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' at ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      } catch {
        dates[entry.id] = entry.date
      }
    })
    setFormattedDates(dates)
  }, [history])

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-[hsl(220,20%,15%)] leading-tight">Optimization History</h2>

      {history.length === 0 ? (
        <div className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-8 text-center">
          <HiOutlineClock className="w-8 h-8 text-[hsl(220,12%,70%)] mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] mb-1">No optimization history yet</h3>
          <p className="text-xs text-[hsl(220,12%,50%)]">Run your first campaign analysis to see results here.</p>
        </div>
      ) : (
        <div className="space-y-1.5">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="bg-white border border-[hsl(220,15%,88%)] rounded-sm p-3 flex items-center justify-between gap-2 hover:bg-[hsl(220,10%,96%)] transition-colors cursor-pointer"
              onClick={() => onViewReport(entry)}
            >
              <div className="min-w-0">
                <h4 className="text-sm font-medium text-[hsl(220,20%,15%)] truncate leading-tight">{entry.campaignName}</h4>
                <p className="text-xs text-[hsl(220,12%,50%)] mt-0.5">{formattedDates[entry.id] ?? ''}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <ScoreBadge score={entry.optimizationScore} />
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(entry.id)
                  }}
                  className="p-1 text-[hsl(220,12%,60%)] hover:text-[hsl(0,70%,50%)] transition-colors"
                  title="Delete entry"
                >
                  <HiOutlineTrash className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function Page() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'results' | 'history'>('dashboard')
  const [activeTab, setActiveTab] = useState(0)
  const [loading, setLoading] = useState(false)
  const [report, setReport] = useState<OptimizationReport | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const emptyForm: FormData = {
    campaignName: '',
    industry: '',
    targetUrl: '',
    ctr: '',
    cpc: '',
    conversions: '',
    costPerConversion: '',
    qualityScore: '',
    monthlyBudget: '',
    keywords: '',
    existingAdCopy: '',
    competitorUrls: '',
    audienceDescription: '',
  }

  const [formData, setFormData] = useState<FormData>(emptyForm)

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // Ignore parse errors
    }
  }, [])

  // Apply sample data when toggled
  useEffect(() => {
    if (sampleMode) {
      setFormData(SAMPLE_FORM)
      setReport(SAMPLE_REPORT)
      if (history.length === 0) {
        setHistory(SAMPLE_HISTORY)
      }
    } else {
      setFormData(emptyForm)
      setReport(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sampleMode])

  const handleOptimize = async () => {
    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)

    const message = `Analyze and optimize this Google Ads campaign:

Campaign: ${formData.campaignName}
Industry: ${formData.industry}
Target URL: ${formData.targetUrl}

Performance Metrics:
- CTR: ${formData.ctr}%
- CPC: $${formData.cpc}
- Conversions: ${formData.conversions}
- Cost per Conversion: $${formData.costPerConversion}
- Quality Score: ${formData.qualityScore}/10
- Monthly Budget: $${formData.monthlyBudget}

Current Keywords: ${formData.keywords}

${formData.existingAdCopy ? `Existing Ad Copy:\n${formData.existingAdCopy}` : ''}
${formData.competitorUrls ? `Competitor URLs: ${formData.competitorUrls}` : ''}
${formData.audienceDescription ? `Target Audience: ${formData.audienceDescription}` : ''}

Provide a comprehensive optimization report with performance diagnosis, keyword recommendations, ad copy variations, bid/budget adjustments, competitive intelligence, and a prioritized action plan.`

    try {
      const result = await callAIAgent(message, AGENT_ID)
      if (result.success && result?.response?.result) {
        const data = result.response.result as OptimizationReport
        setReport(data)
        const historyEntry: HistoryEntry = {
          id: Date.now().toString(),
          campaignName: data?.campaign_name ?? formData.campaignName,
          date: new Date().toISOString(),
          optimizationScore: data?.optimization_score ?? 0,
          report: data,
        }
        const updatedHistory = [historyEntry, ...history]
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory))
        } catch {
          // localStorage full
        }
        setHistory(updatedHistory)
        setCurrentView('results')
        setActiveTab(0)
      } else {
        setError(result?.error ?? result?.response?.message ?? 'Analysis failed. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const handleNewAnalysis = () => {
    setCurrentView('dashboard')
    setReport(null)
    setError(null)
    if (!sampleMode) {
      setFormData(emptyForm)
    }
  }

  const handleViewHistoryReport = (entry: HistoryEntry) => {
    setReport(entry.report)
    setCurrentView('results')
    setActiveTab(0)
  }

  const handleDeleteHistory = (id: string) => {
    const updated = history.filter((h) => h.id !== id)
    setHistory(updated)
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
    } catch {
      // ignore
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[hsl(220,15%,97%)] text-[hsl(220,20%,15%)] font-sans">
        <Sidebar
          currentView={currentView}
          setCurrentView={setCurrentView}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        <div className="lg:ml-56 min-h-screen flex flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-20 flex items-center justify-between px-3 py-2 bg-white border-b border-[hsl(220,15%,88%)]">
            <div className="flex items-center gap-2">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1 rounded-sm hover:bg-[hsl(220,10%,90%)]">
                <HiOutlineBars3 className="w-5 h-5" />
              </button>
              <h2 className="text-sm font-semibold text-[hsl(220,20%,15%)] leading-tight">
                {currentView === 'dashboard' ? 'Campaign Optimization' : currentView === 'results' ? 'Optimization Report' : 'History'}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {activeAgentId && (
                <span className="flex items-center gap-1.5 text-xs text-[hsl(220,75%,50%)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[hsl(220,75%,50%)] animate-pulse" />
                  Agent active
                </span>
              )}
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <span className="text-xs text-[hsl(220,12%,50%)]">Sample Data</span>
                <button
                  role="switch"
                  aria-checked={sampleMode}
                  onClick={() => setSampleMode(!sampleMode)}
                  className={`relative w-8 h-[18px] rounded-full transition-colors ${sampleMode ? 'bg-[hsl(220,75%,50%)]' : 'bg-[hsl(220,10%,80%)]'}`}
                >
                  <span className={`absolute top-[2px] left-[2px] w-[14px] h-[14px] rounded-full bg-white transition-transform ${sampleMode ? 'translate-x-[14px]' : 'translate-x-0'}`} />
                </button>
              </label>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 p-3 overflow-y-auto">
            {loading && <LoadingOverlay />}

            {!loading && currentView === 'dashboard' && (
              <DashboardView
                formData={formData}
                setFormData={setFormData}
                onOptimize={sampleMode && report ? () => { setCurrentView('results'); setActiveTab(0) } : handleOptimize}
                loading={loading}
                error={error}
              />
            )}

            {!loading && currentView === 'results' && report && (
              <ResultsView
                report={report}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onNewAnalysis={handleNewAnalysis}
              />
            )}

            {!loading && currentView === 'results' && !report && (
              <div className="text-center py-12">
                <p className="text-sm text-[hsl(220,12%,50%)] mb-3">No report loaded.</p>
                <button
                  onClick={handleNewAnalysis}
                  className="px-4 py-2 text-sm font-medium text-white bg-[hsl(220,75%,50%)] rounded-sm hover:bg-[hsl(220,75%,45%)] transition-colors"
                >
                  Go to Dashboard
                </button>
              </div>
            )}

            {!loading && currentView === 'history' && (
              <HistoryView
                history={sampleMode && history.length === 0 ? SAMPLE_HISTORY : history}
                onViewReport={handleViewHistoryReport}
                onDelete={handleDeleteHistory}
              />
            )}
          </main>

          {/* Agent Info Footer */}
          <footer className="border-t border-[hsl(220,15%,88%)] bg-white px-3 py-2">
            <div className="flex items-center gap-3 text-[10px] text-[hsl(220,12%,50%)]">
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${activeAgentId ? 'bg-[hsl(160,65%,40%)] animate-pulse' : 'bg-[hsl(220,10%,75%)]'}`} />
                <span className="font-medium">Ads Optimization Manager</span>
              </div>
              <span className="hidden sm:inline">Coordinates performance diagnosis, keyword research, ad copy, bidding, and competitive analysis</span>
              <span className="font-mono opacity-50 ml-auto">{AGENT_ID}</span>
            </div>
          </footer>
        </div>
      </div>
    </ErrorBoundary>
  )
}
