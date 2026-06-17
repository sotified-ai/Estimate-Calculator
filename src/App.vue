<script setup>
import { ref, computed, watch } from 'vue'
import { calculate, PRODUCTIVITY_MODELS, RISK_LEVELS, PLANNING_MODES } from './composables/useCalculator.js'

const inputs = ref({
  totalTestCases: 1000,
  lowComplexityPct: 0.3,
  medComplexityPct: 0.5,
  highComplexityPct: 0.2,
  newTCPercent: 1,
  updatedTCPercent: 0,
  sitCycles: 1,
  uatCycles: 2,
  regressionCoveragePct: 0.3,
  updateEffortFactorPct: 0.2,
  smokeTestPct: 0.1,
  expectedDefects: 80,
  faultVerificationPct: 0.2,
  faultVerificationEffortPerDefect: 0.25,
  workingHoursPerDay: 6,
  workingDaysPerMonth: 20,
  resourceCostPerMonth: 2000,
  projectDuration: 30,
  teamSize: 4,
  planningPct: 0.05,
  optionalTestManagementPct: 0,
  testClosurePct: 0.03,
  planningMode: 'Estimate Team Size',
  productivityModel: 'Enterprise Banking',
  customDesignLow: 0.2,
  customDesignMed: 0.35,
  customDesignHigh: 0.7,
  customExecLow: 0.2,
  customExecMed: 0.35,
  customExecHigh: 0.75,
  riskPlanning: 'None',
  riskDesign: 'None',
  riskExecution: 'None',
  riskRegression: 'None',
  riskFaultVerification: 'None',
  riskClosure: 'None',
})

const showResults = ref(false)
const activeTab = ref('dashboard')
const rateUnit = ref('hours')
const printMode = ref(false)

const results = computed(() => {
  const total = inputs.value.lowComplexityPct + inputs.value.medComplexityPct + inputs.value.highComplexityPct
  if (Math.abs(total - 1) > 0.01) return null
  return calculate(inputs.value)
})

const effortBreakdown = computed(() => {
  if (!results.value) return []
  const t = results.value.totals
  const total = t.totalMD
  const items = [
    { name: 'Planning', md: t.planning.md, hours: t.planning.hours },
    { name: 'Design', md: t.design.md, hours: t.design.hours },
    { name: 'SIT Execution', md: t.sit.md, hours: t.sit.hours },
    { name: 'Smoke Test', md: t.smoke.md, hours: t.smoke.hours },
    { name: 'UAT1', md: t.uat1.md, hours: t.uat1.hours },
    { name: 'UAT2', md: t.uat2.md, hours: t.uat2.hours },
    { name: 'Additional UAT', md: t.additionalUAT.md, hours: t.additionalUAT.hours },
    { name: 'Regression', md: t.regression.md, hours: t.regression.hours },
    { name: 'Fault Verification', md: t.faultVerification.md, hours: t.faultVerification.hours },
    { name: 'Test Management', md: t.testManagement.md, hours: t.testManagement.hours },
    { name: 'Test Closure', md: t.testClosure.md, hours: t.testClosure.hours },
  ]
  return items.filter(i => i.md > 0).map(i => ({ ...i, pct: total > 0 ? (i.md / total) : 0 }))
})

const totalCycles = computed(() => {
  return inputs.value.sitCycles + inputs.value.uatCycles + (inputs.value.regressionCoveragePct > 0 ? 1 : 0)
})

const barColors = ['#0f3460', '#1e6091', '#3b82f6', '#60a5fa', '#93c5fd', '#06b6d4', '#14b8a6', '#f59e0b', '#f97316', '#ef4444']

const activeRatesSummary = computed(() => {
  const d = PRODUCTIVITY_MODELS[inputs.value.productivityModel]?.design
  if (!d) return ''
  return `D: ${d.low}/${d.medium}/${d.high} hrs/TC`
})

const effortSummaryItems = computed(() => {
  if (!results.value) return []
  const t = results.value.totals
  const total = t.totalHours
  const items = [
    { label: 'Design', hours: t.design.hours, color: '#0f3460' },
    { label: 'SIT Execution', hours: t.sit.hours, color: '#1e6091' },
    { label: 'Smoke Test', hours: t.smoke.hours, color: '#06b6d4' },
    { label: 'UAT1', hours: t.uat1.hours, color: '#3b82f6' },
    { label: 'UAT2', hours: t.uat2.hours, color: '#60a5fa' },
    { label: 'Regression', hours: t.regression.hours, color: '#93c5fd' },
    { label: 'Fault Verification', hours: t.faultVerification.hours, color: '#f59e0b' },
    { label: 'Test Management', hours: t.testManagement.hours, color: '#a855f7' },
    { label: 'Planning', hours: t.planning.hours, color: '#14b8a6' },
    { label: 'Test Closure', hours: t.testClosure.hours, color: '#f97316' },
  ]
  return items.filter(i => i.hours > 0).map(i => ({ ...i, pct: total > 0 ? (i.hours / total) : 0 }))
})

const modelRates = computed(() => {
  const mult = rateUnit.value === 'minutes' ? 60 : 1
  const unit = rateUnit.value === 'minutes' ? 'min' : 'hrs'
  const rows = Object.entries(PRODUCTIVITY_MODELS).map(([key, m]) => ({
    name: m.name,
    description: m.description,
    active: inputs.value.productivityModel === key,
    design: {
      low: +(m.design.low * mult).toFixed(2),
      medium: +(m.design.medium * mult).toFixed(2),
      high: +(m.design.high * mult).toFixed(2),
    },
    execution: {
      low: +(m.execution.low * mult).toFixed(2),
      medium: +(m.execution.medium * mult).toFixed(2),
      high: +(m.execution.high * mult).toFixed(2),
    },
  }))
  return { rows, unit }
})

const activeModelRates = computed(() => {
  const mult = rateUnit.value === 'minutes' ? 60 : 1
  const m = PRODUCTIVITY_MODELS[inputs.value.productivityModel]
  if (!m) return null
  return {
    design: {
      low: +(m.design.low * mult).toFixed(2),
      medium: +(m.design.medium * mult).toFixed(2),
      high: +(m.design.high * mult).toFixed(2),
    },
    execution: {
      low: +(m.execution.low * mult).toFixed(2),
      medium: +(m.execution.medium * mult).toFixed(2),
      high: +(m.execution.high * mult).toFixed(2),
    },
    unit: rateUnit.value === 'minutes' ? 'min' : 'hrs',
  }
})

watch(() => inputs.value.newTCPercent, (val) => {
  inputs.value.updatedTCPercent = 1 - val
})

watch(() => inputs.value.lowComplexityPct + inputs.value.medComplexityPct + inputs.value.highComplexityPct, (val) => {
  // auto-balance
}, { flush: 'post' })

function fmt(val, decimals = 2) {
  if (val === null || val === undefined || val === '-' || isNaN(val)) return '-'
  return Number(val).toFixed(decimals)
}

function fmtPct(val) {
  if (val === null || val === undefined || isNaN(val)) return '-'
  return (Number(val) * 100).toFixed(1) + '%'
}

function fmtCurrency(val) {
  if (val === null || val === undefined || isNaN(val)) return '-'
  return '$' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function generate() {
  showResults.value = true
  activeTab.value = 'dashboard'
}

function printResults() {
  printMode.value = true
  setTimeout(() => {
    window.print()
    setTimeout(() => { printMode.value = false }, 500)
  }, 100)
}
</script>

<template>
  <div class="app">
    <header class="header">
      <div class="header-bg">
        <div class="header-orb header-orb-1"></div>
        <div class="header-orb header-orb-2"></div>
        <div class="header-orb header-orb-3"></div>
        <div class="header-grid"></div>
      </div>
      <div class="header-inner">
        <div class="header-left">
          <div class="header-logo">
            <div class="logo-mark">
              <span class="logo-k">K</span>
              <span class="logo-plus">+</span>
            </div>
            <div class="logo-sep"></div>
            <div class="logo-text">
              <span class="logo-brand">KTM</span>
              <span class="logo-sub">TESTING</span>
            </div>
          </div>
        </div>
        <div class="header-center">
          <div class="header-title-wrap">
            <span class="header-eyebrow">Effort Estimation Platform</span>
            <h1 class="header-title">Project Cost <span class="header-accent">&</span> Effort Evaluator</h1>
            <p class="header-desc">Scenario-based estimation with selectable productivity models and capacity-based delivery forecasting</p>
          </div>
        </div>
        <div class="header-right">
          <div class="header-chip">
            <span class="chip-dot"></span>
            <span class="chip-text">v1.0</span>
          </div>
        </div>
      </div>
    </header>

    <div class="main-layout">
      <!-- LEFT: INPUTS -->
      <aside class="sidebar">
        <div class="input-section">
          <h2>Scope Inputs</h2>
          <div class="field">
            <label>Total Test Cases</label>
            <input type="number" v-model.number="inputs.totalTestCases" min="0" />
          </div>
          <div class="field">
            <label>Low Complexity %</label>
            <input type="number" v-model.number="inputs.lowComplexityPct" min="0" max="1" step="0.05" />
            <span class="field-pct">{{ fmtPct(inputs.lowComplexityPct) }}</span>
          </div>
          <div class="field">
            <label>Medium Complexity %</label>
            <input type="number" v-model.number="inputs.medComplexityPct" min="0" max="1" step="0.05" />
            <span class="field-pct">{{ fmtPct(inputs.medComplexityPct) }}</span>
          </div>
          <div class="field">
            <label>High Complexity %</label>
            <input type="number" v-model.number="inputs.highComplexityPct" min="0" max="1" step="0.05" />
            <span class="field-pct">{{ fmtPct(inputs.highComplexityPct) }}</span>
          </div>
          <div class="field-hint" :class="{ error: Math.abs(inputs.lowComplexityPct + inputs.medComplexityPct + inputs.highComplexityPct - 1) > 0.01 }">
            Total: {{ fmtPct(inputs.lowComplexityPct + inputs.medComplexityPct + inputs.highComplexityPct) }}
            (must equal 100%)
          </div>
          <div class="field">
            <label>New Test Case %</label>
            <input type="number" v-model.number="inputs.newTCPercent" min="0" max="1" step="0.05" />
            <span class="field-pct">{{ fmtPct(inputs.newTCPercent) }}</span>
          </div>
          <div class="field">
            <label>Updated Test Case %</label>
            <input type="number" v-model.number="inputs.updatedTCPercent" min="0" max="1" step="0.05" disabled />
            <span class="field-pct">{{ fmtPct(inputs.updatedTCPercent) }}</span>
          </div>
          <div class="field">
            <label>SIT Cycles</label>
            <input type="number" v-model.number="inputs.sitCycles" min="0" />
          </div>
          <div class="field">
            <label>UAT Cycles</label>
            <input type="number" v-model.number="inputs.uatCycles" min="0" />
          </div>
          <div class="field">
            <label>Regression Coverage %</label>
            <input type="number" v-model.number="inputs.regressionCoveragePct" min="0" max="1" step="0.05" />
            <span class="field-pct">{{ fmtPct(inputs.regressionCoveragePct) }}</span>
          </div>
          <div class="field">
            <label>Update Effort Factor %</label>
            <input type="number" v-model.number="inputs.updateEffortFactorPct" min="0" max="1" step="0.05" />
            <span class="field-pct">{{ fmtPct(inputs.updateEffortFactorPct) }}</span>
          </div>
          <div class="field">
            <label>Smoke Test %</label>
            <input type="number" v-model.number="inputs.smokeTestPct" min="0" max="1" step="0.05" />
            <span class="field-pct">{{ fmtPct(inputs.smokeTestPct) }}</span>
          </div>
        </div>

        <div class="input-section">
          <h2>Fault Verification</h2>
          <div class="field">
            <label>Expected UAT Defects Found</label>
            <input type="number" v-model.number="inputs.expectedDefects" min="0" />
          </div>
          <div class="field">
            <label>Fault Verification %</label>
            <input type="number" v-model.number="inputs.faultVerificationPct" min="0" max="1" step="0.05" />
            <span class="field-pct">{{ fmtPct(inputs.faultVerificationPct) }}</span>
          </div>
          <div class="field">
            <label>FV Effort Per Defect (hrs)</label>
            <input type="number" v-model.number="inputs.faultVerificationEffortPerDefect" min="0" step="0.05" />
          </div>
        </div>

        <div class="input-section">
          <h2>Resource & Cost</h2>
          <div class="field">
            <label>Working Hours/Day</label>
            <input type="number" v-model.number="inputs.workingHoursPerDay" min="1" />
          </div>
          <div class="field">
            <label>Working Days/Month</label>
            <input type="number" v-model.number="inputs.workingDaysPerMonth" min="1" />
          </div>
          <div class="field">
            <label>Resource Cost/Month ($)</label>
            <input type="number" v-model.number="inputs.resourceCostPerMonth" min="0" />
          </div>
          <div class="field">
            <label>Project Duration (days)</label>
            <input type="number" v-model.number="inputs.projectDuration" min="1" />
          </div>
          <div class="field">
            <label>Team Size</label>
            <input type="number" v-model.number="inputs.teamSize" min="1" />
          </div>
        </div>

        <div class="input-section">
          <h2>Overhead Assumptions</h2>
          <div class="field">
            <label>Planning %</label>
            <input type="number" v-model.number="inputs.planningPct" min="0" max="1" step="0.01" />
            <span class="field-pct">{{ fmtPct(inputs.planningPct) }}</span>
          </div>
          <div class="field">
            <label>Optional Test Management %</label>
            <input type="number" v-model.number="inputs.optionalTestManagementPct" min="0" max="1" step="0.01" />
            <span class="field-pct">{{ fmtPct(inputs.optionalTestManagementPct) }}</span>
            <span class="field-hint" style="margin-top:2px;margin-bottom:0">Keep 0% if already included under Planning</span>
          </div>
          <div class="field">
            <label>Test Closure %</label>
            <input type="number" v-model.number="inputs.testClosurePct" min="0" max="1" step="0.01" />
            <span class="field-pct">{{ fmtPct(inputs.testClosurePct) }}</span>
          </div>
        </div>

        <div class="input-section">
          <h2>Risk Factors (Optional)</h2>
          <div class="field" v-for="phase in ['Planning', 'Design', 'Execution', 'Regression', 'FaultVerification', 'Closure']" :key="phase">
            <label>{{ phase.replace(/([A-Z])/g, ' $1').trim() }} Risk</label>
            <select v-model="inputs['risk' + phase]">
              <option v-for="(pct, level) in RISK_LEVELS" :key="level" :value="level">
                {{ level }} ({{ pct * 100 }}%)
              </option>
            </select>
          </div>
        </div>

        <div class="input-section">
          <h2>Planning Mode & Model</h2>
          <div class="field">
            <label>Planning Mode</label>
            <select v-model="inputs.planningMode">
              <option v-for="mode in PLANNING_MODES" :key="mode" :value="mode">{{ mode }}</option>
            </select>
          </div>
          <div class="field">
            <label>Productivity Model</label>
            <select v-model="inputs.productivityModel">
              <option v-for="(model, key) in PRODUCTIVITY_MODELS" :key="key" :value="key">
                {{ model.name }}
              </option>
            </select>
          </div>
          <div class="field-hint">{{ PRODUCTIVITY_MODELS[inputs.productivityModel].description }}</div>

          <template v-if="inputs.productivityModel === 'Custom'">
            <h3>Custom Design Rates (hrs/TC)</h3>
            <div class="field-row">
              <div class="field">
                <label>Low</label>
                <input type="number" v-model.number="inputs.customDesignLow" min="0" step="0.01" />
              </div>
              <div class="field">
                <label>Med</label>
                <input type="number" v-model.number="inputs.customDesignMed" min="0" step="0.01" />
              </div>
              <div class="field">
                <label>High</label>
                <input type="number" v-model.number="inputs.customDesignHigh" min="0" step="0.01" />
              </div>
            </div>
            <h3>Custom Execution Rates (hrs/TC)</h3>
            <div class="field-row">
              <div class="field">
                <label>Low</label>
                <input type="number" v-model.number="inputs.customExecLow" min="0" step="0.01" />
              </div>
              <div class="field">
                <label>Med</label>
                <input type="number" v-model.number="inputs.customExecMed" min="0" step="0.01" />
              </div>
              <div class="field">
                <label>High</label>
                <input type="number" v-model.number="inputs.customExecHigh" min="0" step="0.01" />
              </div>
            </div>
          </template>
        </div>

        <button class="btn-generate" @click="generate">
          Calculate
        </button>
      </aside>

      <!-- RIGHT: RESULTS -->
      <main class="content" v-if="showResults && results">
        <div class="tabs-row">
          <div class="tabs">
            <button :class="{ active: activeTab === 'dashboard' }" @click="activeTab = 'dashboard'">Dashboard</button>
            <button :class="{ active: activeTab === 'calculations' }" @click="activeTab = 'calculations'">Calculations</button>
            <button :class="{ active: activeTab === 'models' }" @click="activeTab = 'models'">Models & Rates</button>
          </div>
          <button class="btn-print" @click="printResults">
            <span class="print-icon">&#128424;</span>
            Print / PDF
          </button>
        </div>

        <!-- DASHBOARD TAB -->
        <div v-if="activeTab === 'dashboard' || printMode" class="tab-content" :class="{ 'print-section': printMode && activeTab !== 'dashboard' }">
          <!-- Risk Banner (if any risk set) -->
          <div class="risk-banner" v-if="results.risk.additions.total > 0">
            <div class="risk-banner-icon">!</div>
            <div class="risk-banner-body">
              <span class="risk-banner-title">Risk Contingency Applied</span>
              <span class="risk-banner-detail">+{{ fmt(results.risk.additions.totalMD) }} MD &middot; {{ fmtCurrency(results.risk.totalWithRiskCost) }} total with risk</span>
            </div>
            <div class="risk-banner-values">
              <div class="risk-banner-item">
                <span class="rb-label">Baseline</span>
                <span class="rb-value">{{ fmt(results.totals.totalMD) }} MD</span>
              </div>
              <div class="risk-banner-item">
                <span class="rb-label">+ Risk</span>
                <span class="rb-value rb-risk">+{{ fmt(results.risk.additions.totalMD) }}</span>
              </div>
              <div class="risk-banner-item">
                <span class="rb-label">Final</span>
                <span class="rb-value rb-final">{{ fmt(results.risk.totalWithRiskMD) }} MD</span>
              </div>
            </div>
          </div>

          <!-- Hero KPI Row -->
          <div class="hero-kpi">
            <div class="hero-card hero-primary">
              <div class="hero-card-top">
                <span class="hero-icon">MD</span>
                <span class="hero-badge">Effort</span>
              </div>
              <div class="hero-card-main">
                <div class="hero-number">{{ fmt(results.totals.totalMD) }}</div>
                <div class="hero-unit">Man Days</div>
              </div>
              <div class="hero-card-footer">
                <span>{{ fmt(results.totals.totalHours) }} hours</span>
                <span class="hero-sep">&middot;</span>
                <span>{{ fmt(results.execution.totalHours + results.execution.sit.hours, 0) }} exec hrs</span>
              </div>
            </div>
            <div class="hero-card hero-cost">
              <div class="hero-card-top">
                <span class="hero-icon">$</span>
                <span class="hero-badge">Cost</span>
              </div>
              <div class="hero-card-main">
                <div class="hero-number">{{ fmtCurrency(results.cost.totalCost) }}</div>
                <div class="hero-unit">Total Project Cost</div>
              </div>
              <div class="hero-card-footer">
                <span>{{ fmtCurrency(results.cost.dailyCost) }}/day</span>
                <span class="hero-sep">&middot;</span>
                <span>{{ fmtCurrency(results.cost.costPerCycle) }}/cycle</span>
              </div>
            </div>
            <div class="hero-card hero-resource">
              <div class="hero-card-top">
                <span class="hero-icon">T</span>
                <span class="hero-badge">Resource</span>
              </div>
              <div class="hero-card-main">
                <div class="hero-number" v-if="results.resourcePlanning.mode === 'Estimate Team Size'">{{ results.resourcePlanning.requiredTeamSize }}</div>
                <div class="hero-number" v-else-if="results.resourcePlanning.mode === 'Estimate Duration'">{{ results.resourcePlanning.requiredDuration }}</div>
                <div class="hero-number" v-else>{{ fmt(results.resourcePlanning.capacityGap) }}</div>
                <div class="hero-unit" v-if="results.resourcePlanning.mode === 'Estimate Team Size'">Required People</div>
                <div class="hero-unit" v-else-if="results.resourcePlanning.mode === 'Estimate Duration'">Working Days Needed</div>
                <div class="hero-unit" v-else>Capacity Gap (MD)</div>
              </div>
              <div class="hero-card-footer">
                <span v-if="results.resourcePlanning.mode === 'Estimate Team Size'">for {{ inputs.projectDuration }} days</span>
                <span v-else-if="results.resourcePlanning.mode === 'Estimate Duration'">for {{ inputs.teamSize }} people</span>
                <span v-else :class="{ 'hero-surplus': results.resourcePlanning.capacityGap >= 0, 'hero-shortfall': results.resourcePlanning.capacityGap < 0 }">{{ results.resourcePlanning.gapStatus }}</span>
              </div>
            </div>
          </div>

          <!-- Secondary Stats Row -->
          <div class="secondary-stats">
            <div class="sec-stat">
              <div class="sec-stat-label">Cost / Test Case</div>
              <div class="sec-stat-value">{{ fmtCurrency(results.cost.costPerTC) }}</div>
              <div class="sec-stat-sub">{{ inputs.totalTestCases.toLocaleString() }} total TCs</div>
            </div>
            <div class="sec-stat">
              <div class="sec-stat-label">Runnable TCs</div>
              <div class="sec-stat-value">{{ results.totalRunnableCases.toLocaleString() }}</div>
              <div class="sec-stat-sub">{{ results.smokeTestCases }} smoke tested</div>
            </div>
            <div class="sec-stat">
              <div class="sec-stat-label">Productivity Model</div>
              <div class="sec-stat-value sec-stat-model">{{ inputs.productivityModel }}</div>
              <div class="sec-stat-sub">{{ activeRatesSummary }}</div>
            </div>
            <div class="sec-stat">
              <div class="sec-stat-label">Planning Mode</div>
              <div class="sec-stat-value sec-stat-model">{{ inputs.planningMode }}</div>
              <div class="sec-stat-sub">{{ inputs.sitCycles }} SIT &middot; {{ inputs.uatCycles }} UAT</div>
            </div>
          </div>

          <!-- Two Column: Effort Breakdown + Effort Summary -->
          <div class="dash-two-col">
            <!-- Effort Breakdown -->
            <div class="dash-col-main">
              <div class="dash-card">
                <div class="dash-card-header">
                  <h3>Effort Breakdown</h3>
                  <span class="dash-card-tag">{{ fmt(results.totals.totalMD) }} MD</span>
                </div>
                <div class="effort-bars">
                  <div v-for="(item, idx) in effortBreakdown" :key="item.name" class="effort-bar-row">
                    <div class="eb-left">
                      <span class="eb-dot" :style="{ background: barColors[idx % barColors.length] }"></span>
                      <span class="eb-name">{{ item.name }}</span>
                    </div>
                    <div class="eb-center">
                      <div class="eb-track">
                        <div class="eb-fill" :style="{ width: (item.pct * 100) + '%', background: barColors[idx % barColors.length] }"></div>
                      </div>
                    </div>
                    <div class="eb-right">
                      <span class="eb-md">{{ fmt(item.md) }}</span>
                      <span class="eb-pct">{{ fmtPct(item.pct) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Effort Summary Table -->
            <div class="dash-col-side">
              <div class="dash-card">
                <div class="dash-card-header">
                  <h3>Effort Summary</h3>
                </div>
                <div class="effort-summary-list">
                  <div class="es-item" v-for="item in effortSummaryItems" :key="item.label">
                    <div class="es-label">{{ item.label }}</div>
                    <div class="es-bar-wrap">
                      <div class="es-bar" :style="{ width: (item.pct * 100) + '%', background: item.color }"></div>
                    </div>
                    <div class="es-value">{{ fmt(item.hours) }}h</div>
                  </div>
                  <div class="es-total">
                    <span>Total Hours</span>
                    <span class="es-total-val">{{ fmt(results.totals.totalHours) }}</span>
                  </div>
                </div>
              </div>

              <!-- Active Rates Card -->
              <div class="dash-card">
                <div class="dash-card-header">
                  <h3>Active Rates</h3>
                  <span class="dash-card-tag">{{ inputs.productivityModel }}</span>
                </div>
                <div class="rates-grid">
                  <div class="rates-cell">
                    <div class="rates-activity">Design</div>
                    <div class="rates-vals">
                      <span class="rv"><em>L</em> {{ results.activeRates.design.low }}</span>
                      <span class="rv"><em>M</em> {{ results.activeRates.design.medium }}</span>
                      <span class="rv"><em>H</em> {{ results.activeRates.design.high }}</span>
                    </div>
                  </div>
                  <div class="rates-cell">
                    <div class="rates-activity">Execution</div>
                    <div class="rates-vals">
                      <span class="rv"><em>L</em> {{ results.activeRates.execution.low }}</span>
                      <span class="rv"><em>M</em> {{ results.activeRates.execution.medium }}</span>
                      <span class="rv"><em>H</em> {{ results.activeRates.execution.high }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- CALCULATIONS TAB -->
        <div v-if="activeTab === 'calculations' || printMode" class="tab-content" :class="{ 'print-section': printMode && activeTab !== 'calculations' }">
          <!-- Section 1: Complexity Split -->
          <div class="section-card">
            <h3>1. Complexity Split & New/Update Breakdown</h3>
            <table class="data-table">
              <thead>
                <tr><th>Category</th><th>Percentage</th><th>Count</th></tr>
              </thead>
              <tbody>
                <tr><td>Low Complexity</td><td>{{ fmtPct(inputs.lowComplexityPct) }}</td><td>{{ fmt(results.complexitySplit.low.count, 0) }}</td></tr>
                <tr><td>Medium Complexity</td><td>{{ fmtPct(inputs.medComplexityPct) }}</td><td>{{ fmt(results.complexitySplit.medium.count, 0) }}</td></tr>
                <tr><td>High Complexity</td><td>{{ fmtPct(inputs.highComplexityPct) }}</td><td>{{ fmt(results.complexitySplit.high.count, 0) }}</td></tr>
              </tbody>
            </table>

            <h4>New Test Cases</h4>
            <table class="data-table">
              <thead>
                <tr><th>Type</th><th>Count</th></tr>
              </thead>
              <tbody>
                <tr><td>New Low Cases</td><td>{{ results.newCases.low }}</td></tr>
                <tr><td>New Medium Cases</td><td>{{ results.newCases.medium }}</td></tr>
                <tr><td>New High Cases</td><td>{{ results.newCases.high }}</td></tr>
                <tr class="total-row"><td>Total New Cases</td><td>{{ results.newCases.total }}</td></tr>
              </tbody>
            </table>

            <h4>Updated Test Cases</h4>
            <table class="data-table">
              <thead>
                <tr><th>Type</th><th>Count</th></tr>
              </thead>
              <tbody>
                <tr><td>Updated Low Cases</td><td>{{ results.updatedCases.low }}</td></tr>
                <tr><td>Updated Medium Cases</td><td>{{ results.updatedCases.medium }}</td></tr>
                <tr><td>Updated High Cases</td><td>{{ results.updatedCases.high }}</td></tr>
                <tr class="total-row"><td>Total Updated Cases</td><td>{{ results.updatedCases.total }}</td></tr>
              </tbody>
            </table>

            <div class="summary-box">
              Total Runnable Test Cases: <strong>{{ results.totalRunnableCases }}</strong>
            </div>

            <h4>Smoke Test Deduction</h4>
            <table class="data-table">
              <thead>
                <tr><th>Metric</th><th>Value</th></tr>
              </thead>
              <tbody>
                <tr><td>Smoke Test %</td><td>{{ fmtPct(inputs.smokeTestPct) }}</td></tr>
                <tr><td>Smoke Test Cases</td><td>{{ results.smokeTestCases }}</td></tr>
                <tr><td>Remaining Test Cases (UAT/Regression)</td><td>{{ results.remainingCases.total }}</td></tr>
                <tr><td>Remaining Low</td><td>{{ results.remainingCases.low }}</td></tr>
                <tr><td>Remaining Medium</td><td>{{ results.remainingCases.medium }}</td></tr>
                <tr><td>Remaining High</td><td>{{ results.remainingCases.high }}</td></tr>
              </tbody>
            </table>
          </div>

          <!-- Section 2: Design -->
          <div class="section-card">
            <h3>2. Design Effort</h3>
            <table class="data-table">
              <thead>
                <tr><th>Metric</th><th>Hours</th><th>Man Days</th></tr>
              </thead>
              <tbody>
                <tr><td colspan="3" class="sub-header">NEW TC Design (Full Rate)</td></tr>
                <tr><td>New Low Design</td><td>{{ fmt(results.design.newLow) }}</td><td>{{ fmt(results.design.newLow / inputs.workingHoursPerDay) }}</td></tr>
                <tr><td>New Medium Design</td><td>{{ fmt(results.design.newMed) }}</td><td>{{ fmt(results.design.newMed / inputs.workingHoursPerDay) }}</td></tr>
                <tr><td>New High Design</td><td>{{ fmt(results.design.newHigh) }}</td><td>{{ fmt(results.design.newHigh / inputs.workingHoursPerDay) }}</td></tr>
                <tr><td colspan="3" class="sub-header">UPDATED TC Design (Reduced Rate)</td></tr>
                <tr><td>Updated Low Design</td><td>{{ fmt(results.design.updatedLow) }}</td><td>{{ fmt(results.design.updatedLow / inputs.workingHoursPerDay) }}</td></tr>
                <tr><td>Updated Medium Design</td><td>{{ fmt(results.design.updatedMed) }}</td><td>{{ fmt(results.design.updatedMed / inputs.workingHoursPerDay) }}</td></tr>
                <tr><td>Updated High Design</td><td>{{ fmt(results.design.updatedHigh) }}</td><td>{{ fmt(results.design.updatedHigh / inputs.workingHoursPerDay) }}</td></tr>
                <tr class="total-row"><td>TOTAL DESIGN</td><td>{{ fmt(results.design.totalHours) }}</td><td>{{ fmt(results.design.totalMD) }}</td></tr>
              </tbody>
            </table>
          </div>

          <!-- Section 3: Execution -->
          <div class="section-card">
            <h3>3. Execution Effort</h3>
            <table class="data-table">
              <thead>
                <tr><th>Metric</th><th>Hours</th><th>Man Days</th></tr>
              </thead>
              <tbody>
                <tr><td colspan="3" class="sub-header">Base Execution per Cycle</td></tr>
                <tr><td>Base Execution Hours</td><td>{{ fmt(results.execution.baseExecHours) }}</td><td>{{ fmt(results.execution.baseExecHours / inputs.workingHoursPerDay) }}</td></tr>
                <tr><td colspan="3" class="sub-header">SIT Execution (Full Scope)</td></tr>
                <tr><td>SIT Hours ({{ inputs.sitCycles }} cycle{{ inputs.sitCycles > 1 ? 's' : '' }})</td><td>{{ fmt(results.execution.sit.hours) }}</td><td>{{ fmt(results.execution.sit.md) }}</td></tr>
                <tr><td colspan="3" class="sub-header">Smoke Test Execution</td></tr>
                <tr><td>Smoke Execution</td><td>{{ fmt(results.execution.smoke.hours) }}</td><td>{{ fmt(results.execution.smoke.md) }}</td></tr>
                <tr><td colspan="3" class="sub-header">UAT Execution (Remaining Scope)</td></tr>
                <tr><td>Remaining Base Execution</td><td>{{ fmt(results.execution.uat.remainingBase) }}</td><td>{{ fmt(results.execution.uat.remainingBase / inputs.workingHoursPerDay) }}</td></tr>
                <tr><td>UAT1 (75%)</td><td>{{ fmt(results.execution.uat.uat1.hours) }}</td><td>{{ fmt(results.execution.uat.uat1.md) }}</td></tr>
                <tr><td>UAT2 (60%)</td><td>{{ fmt(results.execution.uat.uat2.hours) }}</td><td>{{ fmt(results.execution.uat.uat2.md) }}</td></tr>
                <tr><td>Additional UAT (40%)</td><td>{{ fmt(results.execution.uat.additional.hours) }}</td><td>{{ fmt(results.execution.uat.additional.md) }}</td></tr>
                <tr><td colspan="3" class="sub-header">Regression Execution</td></tr>
                <tr><td>Regression ({{ fmtPct(inputs.regressionCoveragePct) }})</td><td>{{ fmt(results.execution.regression.hours) }}</td><td>{{ fmt(results.execution.regression.md) }}</td></tr>
                <tr class="total-row"><td>TOTAL EXECUTION</td><td>{{ fmt(results.execution.totalHours) }}</td><td>{{ fmt(results.execution.totalMD) }}</td></tr>
              </tbody>
            </table>
          </div>

          <!-- Section 4: Fault Verification -->
          <div class="section-card">
            <h3>4. Fault Verification</h3>
            <table class="data-table">
              <thead>
                <tr><th>Metric</th><th>Value</th></tr>
              </thead>
              <tbody>
                <tr><td>Expected UAT Defects Found</td><td>{{ inputs.expectedDefects }}</td></tr>
                <tr><td>Fault Verification %</td><td>{{ fmtPct(inputs.faultVerificationPct) }}</td></tr>
                <tr><td>FV Effort Per Defect (hrs)</td><td>{{ inputs.faultVerificationEffortPerDefect }}</td></tr>
                <tr><td>FV Defects</td><td>{{ results.faultVerification.defects }}</td></tr>
                <tr><td>FV Hours</td><td>{{ fmt(results.faultVerification.hours) }}</td></tr>
                <tr><td>FV Man Days</td><td>{{ fmt(results.faultVerification.md) }}</td></tr>
              </tbody>
            </table>
          </div>

          <!-- Section 5: Additional -->
          <div class="section-card">
            <h3>5. Additional Effort</h3>
            <table class="data-table">
              <thead>
                <tr><th>Metric</th><th>Hours</th><th>Man Days</th></tr>
              </thead>
              <tbody>
                <tr><td>Planning ({{ fmtPct(inputs.planningPct) }})</td><td>{{ fmt(results.additional.planning.hours) }}</td><td>{{ fmt(results.additional.planning.md) }}</td></tr>
                <tr><td>Optional Test Management ({{ fmtPct(inputs.optionalTestManagementPct) }})</td><td>{{ fmt(results.additional.testManagement.hours) }}</td><td>{{ fmt(results.additional.testManagement.md) }}</td></tr>
                <tr><td>Test Closure ({{ fmtPct(inputs.testClosurePct) }})</td><td>{{ fmt(results.additional.testClosure.hours) }}</td><td>{{ fmt(results.additional.testClosure.md) }}</td></tr>
                <tr class="total-row"><td>TOTAL ADDITIONAL</td><td>{{ fmt(results.additional.totalHours) }}</td><td>{{ fmt(results.additional.totalMD) }}</td></tr>
              </tbody>
            </table>
          </div>

          <!-- Section 6: Total Effort -->
          <div class="section-card">
            <h3>6. Total Effort Summary</h3>
            <table class="data-table">
              <thead>
                <tr><th>Activity</th><th>Hours</th><th>Man Days</th></tr>
              </thead>
              <tbody>
                <tr><td>Design</td><td>{{ fmt(results.totals.design.hours) }}</td><td>{{ fmt(results.totals.design.md) }}</td></tr>
                <tr><td>SIT Execution</td><td>{{ fmt(results.totals.sit.hours) }}</td><td>{{ fmt(results.totals.sit.md) }}</td></tr>
                <tr><td>Smoke Test</td><td>{{ fmt(results.totals.smoke.hours) }}</td><td>{{ fmt(results.totals.smoke.md) }}</td></tr>
                <tr><td>UAT1</td><td>{{ fmt(results.totals.uat1.hours) }}</td><td>{{ fmt(results.totals.uat1.md) }}</td></tr>
                <tr><td>UAT2</td><td>{{ fmt(results.totals.uat2.hours) }}</td><td>{{ fmt(results.totals.uat2.md) }}</td></tr>
                <tr><td>Additional UAT</td><td>{{ fmt(results.totals.additionalUAT.hours) }}</td><td>{{ fmt(results.totals.additionalUAT.md) }}</td></tr>
                <tr><td>Regression</td><td>{{ fmt(results.totals.regression.hours) }}</td><td>{{ fmt(results.totals.regression.md) }}</td></tr>
                <tr><td>Fault Verification</td><td>{{ fmt(results.totals.faultVerification.hours) }}</td><td>{{ fmt(results.totals.faultVerification.md) }}</td></tr>
                <tr><td>Planning</td><td>{{ fmt(results.totals.planning.hours) }}</td><td>{{ fmt(results.totals.planning.md) }}</td></tr>
                <tr><td>Test Management</td><td>{{ fmt(results.totals.testManagement.hours) }}</td><td>{{ fmt(results.totals.testManagement.md) }}</td></tr>
                <tr><td>Test Closure</td><td>{{ fmt(results.totals.testClosure.hours) }}</td><td>{{ fmt(results.totals.testClosure.md) }}</td></tr>
                <tr class="total-row"><td>TOTAL HOURS</td><td>{{ fmt(results.totals.totalHours) }}</td><td></td></tr>
                <tr class="total-row"><td>TOTAL MAN DAYS</td><td>{{ fmt(results.totals.totalMD) }}</td><td>{{ fmt(results.totals.totalMD) }}</td></tr>
              </tbody>
            </table>
          </div>

          <!-- Section 7: Resource Planning -->
          <div class="section-card">
            <h3>7. Resource Planning ({{ inputs.planningMode }})</h3>
            <table class="data-table">
              <thead>
                <tr><th>Parameter</th><th>Value</th><th>Unit</th></tr>
              </thead>
              <tbody>
                <tr><td>Planning Mode</td><td>{{ inputs.planningMode }}</td><td></td></tr>
                <tr><td>Input: Project Duration</td><td>{{ inputs.projectDuration }}</td><td>days</td></tr>
                <tr><td>Input: Team Size</td><td>{{ inputs.teamSize }}</td><td>people</td></tr>
                <tr><td>Total Man Days Required</td><td>{{ fmt(results.resourcePlanning.totalMD) }}</td><td>MD</td></tr>
                <tr v-if="results.resourcePlanning.mode === 'Estimate Team Size'">
                  <td>Required Team Size</td>
                  <td>{{ results.resourcePlanning.requiredTeamSize }}</td>
                  <td>resources</td>
                </tr>
                <tr v-if="results.resourcePlanning.mode === 'Estimate Duration'">
                  <td>Required Duration</td>
                  <td>{{ results.resourcePlanning.requiredDuration }}</td>
                  <td>days</td>
                </tr>
                <template v-if="results.resourcePlanning.mode === 'Estimate Capacity Gap'">
                  <tr>
                    <td>Available Capacity</td>
                    <td>{{ results.resourcePlanning.availableCapacity }}</td>
                    <td>MD</td>
                  </tr>
                  <tr>
                    <td>Capacity Gap</td>
                    <td :class="{ surplus: results.resourcePlanning.capacityGap >= 0, shortfall: results.resourcePlanning.capacityGap < 0 }">
                      {{ fmt(results.resourcePlanning.capacityGap) }}
                    </td>
                    <td>MD</td>
                  </tr>
                  <tr>
                    <td>Gap Status</td>
                    <td :class="{ surplus: results.resourcePlanning.capacityGap >= 0, shortfall: results.resourcePlanning.capacityGap < 0 }">
                      {{ results.resourcePlanning.gapStatus }}
                    </td>
                    <td></td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>

          <!-- Section 8: Cost -->
          <div class="section-card">
            <h3>8. Cost Calculation</h3>
            <table class="data-table">
              <thead>
                <tr><th>Metric</th><th>Value</th></tr>
              </thead>
              <tbody>
                <tr><td>Resource Cost per Month</td><td>{{ fmtCurrency(inputs.resourceCostPerMonth) }}</td></tr>
                <tr><td>Working Days per Month</td><td>{{ inputs.workingDaysPerMonth }}</td></tr>
                <tr><td>Daily Resource Cost</td><td>{{ fmtCurrency(results.cost.dailyCost) }}</td></tr>
                <tr><td>Total Project Cost</td><td class="total-row">{{ fmtCurrency(results.cost.totalCost) }}</td></tr>
                <tr><td>Cost per Test Case</td><td>{{ fmtCurrency(results.cost.costPerTC) }}</td></tr>
                <tr><td>Cost per Execution Cycle</td><td>{{ fmtCurrency(results.cost.costPerCycle) }}</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- MODELS TAB -->
        <div v-if="activeTab === 'models' || printMode" class="tab-content" :class="{ 'print-section': printMode && activeTab !== 'models' }">
          <!-- Toggle -->
          <div class="unit-toggle-wrap">
            <span class="unit-label" :class="{ active: rateUnit === 'hours' }">Hours</span>
            <button class="unit-toggle" :class="{ on: rateUnit === 'minutes' }" @click="rateUnit = rateUnit === 'hours' ? 'minutes' : 'hours'">
              <span class="unit-toggle-knob"></span>
            </button>
            <span class="unit-label" :class="{ active: rateUnit === 'minutes' }">Minutes</span>
          </div>

          <!-- All Models Table -->
          <div class="dash-card">
            <div class="dash-card-header">
              <h3>All Productivity Models</h3>
              <span class="dash-card-tag">Rates in {{ modelRates.unit }}/TC</span>
            </div>
            <div class="models-table-wrap">
              <table class="data-table models-table">
                <thead>
                  <tr>
                    <th class="col-model">Model</th>
                    <th class="col-activity">Activity</th>
                    <th class="col-rate">Low</th>
                    <th class="col-rate">Medium</th>
                    <th class="col-rate">High</th>
                    <th class="col-desc">Description</th>
                  </tr>
                </thead>
                <tbody>
                  <template v-for="row in modelRates.rows" :key="row.name">
                    <tr :class="{ 'selected-row': row.active }">
                      <td class="col-model"><span class="model-name-cell" :class="{ active: row.active }">{{ row.name }}</span></td>
                      <td class="col-activity"><span class="activity-tag activity-design">Design</span></td>
                      <td class="col-rate">{{ row.design.low }}</td>
                      <td class="col-rate">{{ row.design.medium }}</td>
                      <td class="col-rate">{{ row.design.high }}</td>
                      <td class="col-desc" :rowspan="2">{{ row.description }}</td>
                    </tr>
                    <tr :class="{ 'selected-row': row.active }">
                      <td></td>
                      <td class="col-activity"><span class="activity-tag activity-exec">Execution</span></td>
                      <td class="col-rate">{{ row.execution.low }}</td>
                      <td class="col-rate">{{ row.execution.medium }}</td>
                      <td class="col-rate">{{ row.execution.high }}</td>
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Active Model Highlight -->
          <div class="dash-two-col" style="margin-top: 16px;">
            <div class="dash-card" v-if="activeModelRates">
              <div class="dash-card-header">
                <h3>Active Model: {{ inputs.productivityModel }}</h3>
                <span class="dash-card-tag">{{ activeModelRates.unit }}/TC</span>
              </div>
              <div class="active-rates-display">
                <div class="ard-section">
                  <div class="ard-title">Design</div>
                  <div class="ard-values">
                    <div class="ard-val">
                      <span class="ard-badge ard-low">L</span>
                      <span class="ard-num">{{ activeModelRates.design.low }}</span>
                    </div>
                    <div class="ard-val">
                      <span class="ard-badge ard-med">M</span>
                      <span class="ard-num">{{ activeModelRates.design.medium }}</span>
                    </div>
                    <div class="ard-val">
                      <span class="ard-badge ard-high">H</span>
                      <span class="ard-num">{{ activeModelRates.design.high }}</span>
                    </div>
                  </div>
                </div>
                <div class="ard-divider"></div>
                <div class="ard-section">
                  <div class="ard-title">Execution</div>
                  <div class="ard-values">
                    <div class="ard-val">
                      <span class="ard-badge ard-low">L</span>
                      <span class="ard-num">{{ activeModelRates.execution.low }}</span>
                    </div>
                    <div class="ard-val">
                      <span class="ard-badge ard-med">M</span>
                      <span class="ard-num">{{ activeModelRates.execution.medium }}</span>
                    </div>
                    <div class="ard-val">
                      <span class="ard-badge ard-high">H</span>
                      <span class="ard-num">{{ activeModelRates.execution.high }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="dash-card">
              <div class="dash-card-header">
                <h3>Unit Reference</h3>
              </div>
              <div class="unit-ref">
                <div class="unit-ref-item">
                  <div class="unit-ref-hours">Hours</div>
                  <div class="unit-ref-eq">=</div>
                  <div class="unit-ref-mins">Minutes</div>
                </div>
                <div class="unit-ref-examples">
                  <div class="ure" v-for="val in [0.1, 0.15, 0.2, 0.25, 0.35, 0.5, 0.75, 1.0]" :key="val">
                    <span class="ure-h">{{ val }}h</span>
                    <span class="ure-arrow">&rarr;</span>
                    <span class="ure-m">{{ val * 60 }}m</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <main class="content empty" v-else>
        <div class="empty-state">
          <div class="empty-icon">KTM</div>
          <h2>Test Effort Estimation Calculator</h2>
          <p>Configure your inputs on the left panel and click <strong>Calculate</strong> to see results.</p>
          <div class="empty-features">
            <div>Scenario-based estimation</div>
            <div>Selectable productivity models</div>
            <div>Smoke test scope deduction</div>
            <div>Defect-driven fault verification</div>
            <div>Capacity-based delivery forecasting</div>
          </div>
        </div>
      </main>
    </div>

    <footer class="footer">
      <div class="footer-inner">
        <div class="footer-credit">Prepared by <strong>Farrukh Tuheed Khan</strong></div>
        <div class="footer-disclaimer">This calculator is for estimation and forecasting purposes. Actual effort may vary based on project complexity, requirement stability, and environment availability.</div>
      </div>
    </footer>
  </div>
</template>
